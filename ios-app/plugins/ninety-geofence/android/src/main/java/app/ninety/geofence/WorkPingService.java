package app.ninety.geofence;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.content.pm.ServiceInfo;
import android.location.Location;
import android.os.Build;
import android.os.Handler;
import android.os.HandlerThread;
import android.os.IBinder;

import androidx.core.app.NotificationCompat;
import androidx.core.app.ServiceCompat;
import androidx.core.content.ContextCompat;

import com.google.android.gms.location.FusedLocationProviderClient;
import com.google.android.gms.location.LocationCallback;
import com.google.android.gms.location.LocationRequest;
import com.google.android.gms.location.LocationResult;
import com.google.android.gms.location.LocationServices;
import com.google.android.gms.location.Priority;
import com.google.android.gms.tasks.CancellationTokenSource;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.Locale;
import java.util.TimeZone;

/**
 * Ninety v11.298 — «اللوكيشن كل 10 دقايق» (owner 1 Dec 2026: from 9 AM to 9 PM, later only with an installation / overtime task,
 * without draining the battery). While the work window the server gave is open, the phone takes ONE approximate fix every 10 minutes
 * (Wi-Fi / mobile network — «balanced power», no GPS) and sends it to Edge geo-ping, action «ping». GPS is used once, only when the fix is
 * too rough to say whether he is inside the factory / site circle or not. A small permanent notification «Ninety — وقت الشغل» is shown
 * while it runs (Android requires it). It stops by itself at the end of the window the server answered with.
 * Started by: the app (workStart), entering the factory (GeofenceReceiver) and the phone restarting (GeoBootReceiver).
 */
public class WorkPingService extends Service {
    static final String PREFS = "nf_work";
    static final String ACTION_STOP = "app.ninety.geofence.WORK_STOP";
    static final String CHANNEL = "ninety_work";
    static final int NOTE_ID = 47113;
    static final long EVERY_MS = 10 * 60_000L;
    static final int MAX_PENDING = 200;
    static volatile boolean running = false;

    private FusedLocationProviderClient fused;
    private LocationCallback callback;
    private HandlerThread thread;
    private Handler handler;
    private final Object lock = new Object();
    private JSONArray pending = new JSONArray();
    private boolean sending = false;
    private long lastRefine = 0L;

    static SharedPreferences prefs(Context c) { return c.getSharedPreferences(PREFS, Context.MODE_PRIVATE); }

    static boolean hasLocation(Context c) {
        return ContextCompat.checkSelfPermission(c, Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED
                || ContextCompat.checkSelfPermission(c, Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED;
    }

    /** the window the server gave last (from / until / next, ms); when it is stale (another day) a local guess 08:45–21:00 until the server answers */
    static boolean inWindow(Context c) {
        SharedPreferences p = prefs(c);
        if (p.getString("token", null) == null || p.getString("url", null) == null || p.getBoolean("off", false)) return false;
        long now = System.currentTimeMillis();
        long from = p.getLong("from", 0L), until = p.getLong("until", 0L), next = p.getLong("next", 0L);
        if (until > 0 && now < until && now >= from - 15 * 60_000L) return true;
        if (next > now) return false;
        Calendar k = Calendar.getInstance();
        int m = k.get(Calendar.HOUR_OF_DAY) * 60 + k.get(Calendar.MINUTE);
        return m >= 8 * 60 + 45 && m < 21 * 60;
    }

    static void savePlan(Context c, JSONObject plan) {
        if (plan == null) return;
        prefs(c).edit()
                .putLong("from", plan.optLong("from", 0L))
                .putLong("until", plan.optLong("until", 0L))
                .putLong("next", plan.optLong("next", 0L))
                .putBoolean("on", plan.optBoolean("on", false))
                .putLong("planAt", System.currentTimeMillis())
                .apply();
    }

    /** start the service when the window is open (safe to call from anywhere; does nothing otherwise) */
    static void startIfDue(Context c) {
        try {
            if (running || !inWindow(c) || !hasLocation(c) || !GeoStore.hasBackground(c)) return;
            ContextCompat.startForegroundService(c, new Intent(c, WorkPingService.class));
        } catch (Exception ignored) { }
    }

    static void stop(Context c) {
        try {
            if (running) {
                Intent i = new Intent(c, WorkPingService.class); i.setAction(ACTION_STOP);
                c.startService(i);
            }
        } catch (Exception e) {
            try { c.stopService(new Intent(c, WorkPingService.class)); } catch (Exception ignored) { }
        }
    }

    private static String iso(long ms) {
        SimpleDateFormat f = new SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", Locale.US);
        f.setTimeZone(TimeZone.getTimeZone("UTC"));
        return f.format(new Date(ms));
    }

    @Override
    public IBinder onBind(Intent intent) { return null; }

    @Override
    public void onCreate() {
        super.onCreate();
        thread = new HandlerThread("nf-work");
        thread.start();
        handler = new Handler(thread.getLooper());
        try { pending = new JSONArray(prefs(this).getString("pending", "[]")); } catch (Exception e) { pending = new JSONArray(); }
    }

    private Notification note() {
        NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && nm != null && nm.getNotificationChannel(CHANNEL) == null) {
            NotificationChannel ch = new NotificationChannel(CHANNEL, "Work hours", NotificationManager.IMPORTANCE_MIN);
            ch.setShowBadge(false);
            nm.createNotificationChannel(ch);
        }
        PendingIntent open = null;
        try {
            Intent li = getPackageManager().getLaunchIntentForPackage(getPackageName());
            if (li != null) {
                int fl = PendingIntent.FLAG_UPDATE_CURRENT;
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) fl |= PendingIntent.FLAG_IMMUTABLE;
                open = PendingIntent.getActivity(this, 1, li, fl);
            }
        } catch (Exception ignored) { }
        boolean en = !"ar".equals(Locale.getDefault().getLanguage());
        NotificationCompat.Builder b = new NotificationCompat.Builder(this, CHANNEL)
                .setSmallIcon(android.R.drawable.ic_menu_mylocation)
                .setContentTitle(en ? "Ninety — work hours" : "Ninety — وقت الشغل")
                .setContentText(en ? "Approximate location every 10 minutes until the end of the work day" : "مكان تقريبي كل 10 دقايق لحد آخر اليوم")
                .setOngoing(true)
                .setOnlyAlertOnce(true)
                .setSilent(true)
                .setPriority(NotificationCompat.PRIORITY_MIN)
                .setCategory(NotificationCompat.CATEGORY_SERVICE);
        if (open != null) b.setContentIntent(open);
        return b.build();
    }

    private boolean goForeground() {
        try {
            int type = Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q ? ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION : 0;
            ServiceCompat.startForeground(this, NOTE_ID, note(), type);
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        boolean fg = goForeground();
        if (intent != null && ACTION_STOP.equals(intent.getAction())) { finish(); return START_NOT_STICKY; }
        if (!fg || !hasLocation(this) || !inWindow(this)) { finish(); return START_NOT_STICKY; }
        if (!running) startUpdates();
        return START_NOT_STICKY;
    }

    @SuppressLint("MissingPermission")
    private void startUpdates() {
        try {
            fused = LocationServices.getFusedLocationProviderClient(this);
            LocationRequest req = new LocationRequest.Builder(Priority.PRIORITY_BALANCED_POWER_ACCURACY, EVERY_MS)
                    .setMinUpdateIntervalMillis(EVERY_MS - 60_000L)
                    .setWaitForAccurateLocation(false)
                    .build();
            callback = new LocationCallback() {
                @Override
                public void onLocationResult(LocationResult r) {
                    if (r == null) return;
                    Location l = r.getLastLocation();
                    if (l != null) got(l, "a");
                }
            };
            fused.requestLocationUpdates(req, callback, thread.getLooper());
            running = true;
            // one fix right away, so the start itself is a point
            CancellationTokenSource cts = new CancellationTokenSource();
            fused.getCurrentLocation(Priority.PRIORITY_BALANCED_POWER_ACCURACY, cts.getToken())
                    .addOnSuccessListener(l -> { if (l != null) handler.post(() -> got(l, "s")); });
            handler.postDelayed(tick, 5 * 60_000L);
        } catch (Exception e) {
            finish();
        }
    }

    /** every 5 min: the window ended → stop; pending points (no network before) → try again */
    private final Runnable tick = new Runnable() {
        @Override
        public void run() {
            if (!inWindow(WorkPingService.this)) { finish(); return; }
            synchronized (lock) { if (pending.length() > 0) handler.post(WorkPingService.this::send); }
            if (running) handler.postDelayed(this, 5 * 60_000L);
        }
    };

    /** a rough fix right on the edge of the factory / site circle → one GPS fix to decide (at most every 20 min) */
    @SuppressLint("MissingPermission")
    private void got(Location l, String src) {
        if (!running) return;
        try {
            float acc = l.hasAccuracy() ? l.getAccuracy() : 9999f;
            if (acc > 120f && System.currentTimeMillis() - lastRefine > 20 * 60_000L && nearEdge(l, acc)) {
                lastRefine = System.currentTimeMillis();
                CancellationTokenSource cts = new CancellationTokenSource();
                handler.postDelayed(cts::cancel, 40_000L);
                fused.getCurrentLocation(Priority.PRIORITY_HIGH_ACCURACY, cts.getToken())
                        .addOnSuccessListener(g -> handler.post(() -> add(g != null ? g : l, g != null ? "g" : src)))
                        .addOnFailureListener(e -> handler.post(() -> add(l, src)));
                return;
            }
        } catch (Exception ignored) { }
        add(l, src);
    }

    private boolean nearEdge(Location l, float acc) {
        try {
            JSONArray regs = new JSONArray(GeoStore.prefs(this).getString("regions", "[]"));
            for (int k = 0; k < regs.length(); k++) {
                JSONObject r = regs.getJSONObject(k);
                float[] d = new float[1];
                Location.distanceBetween(l.getLatitude(), l.getLongitude(), r.getDouble("lat"), r.getDouble("lng"), d);
                double rad = r.optDouble("radius", 200);
                if (Math.abs(d[0] - rad) < acc + 100) return true;
            }
        } catch (Exception ignored) { }
        return false;
    }

    private void add(Location l, String src) {
        try {
            JSONObject o = new JSONObject();
            o.put("lat", Math.round(l.getLatitude() * 1e5) / 1e5);
            o.put("lng", Math.round(l.getLongitude() * 1e5) / 1e5);
            long t = l.getTime() > 0 && Math.abs(System.currentTimeMillis() - l.getTime()) < 15 * 60_000L ? l.getTime() : System.currentTimeMillis();
            o.put("at", iso(t));
            if (l.hasAccuracy()) o.put("acc", Math.round(l.getAccuracy()));
            o.put("src", src);
            synchronized (lock) {
                pending.put(o);
                if (pending.length() > MAX_PENDING) {
                    JSONArray cut = new JSONArray();
                    for (int i = pending.length() - MAX_PENDING; i < pending.length(); i++) cut.put(pending.get(i));
                    pending = cut;
                }
                prefs(this).edit().putString("pending", pending.toString()).putLong("lastAt", t).apply();
            }
        } catch (Exception ignored) { }
        send();
    }

    /** sends what is waiting; the answer carries the window (plan) — outside it, the service ends. Runs on the service thread. */
    private void send() {
        JSONArray batch;
        synchronized (lock) {
            if (sending || pending.length() == 0) return;
            sending = true;
            batch = pending;
        }
        SharedPreferences p = prefs(this);
        String url = p.getString("url", null), token = p.getString("token", null);
        boolean stop = false;
        HttpURLConnection con = null;
        try {
            if (url == null || token == null) return;
            JSONObject b = new JSONObject();
            b.put("action", "ping"); b.put("token", token); b.put("pts", batch); b.put("plat", "android");
            con = (HttpURLConnection) new URL(url).openConnection();
            con.setRequestMethod("POST"); con.setConnectTimeout(15000); con.setReadTimeout(20000); con.setDoOutput(true);
            con.setRequestProperty("content-type", "application/json");
            try (OutputStream os = con.getOutputStream()) { os.write(b.toString().getBytes(StandardCharsets.UTF_8)); }
            int code = con.getResponseCode();
            if (code == 200) {
                String body = "";
                try (InputStream is = con.getInputStream(); ByteArrayOutputStream bo = new ByteArrayOutputStream()) {
                    byte[] buf = new byte[4096]; int n;
                    while ((n = is.read(buf)) > 0) bo.write(buf, 0, n);
                    body = bo.toString("UTF-8");
                } catch (Exception ignored) { }
                synchronized (lock) {
                    JSONArray rest = new JSONArray();
                    for (int i = batch.length(); i < pending.length(); i++) rest.put(pending.get(i));
                    pending = rest;
                    p.edit().putString("pending", pending.toString()).putLong("sentAt", System.currentTimeMillis()).apply();
                }
                try {
                    JSONObject root = new JSONObject(body);
                    JSONObject plan = root.optJSONObject("plan");
                    if (plan != null) { savePlan(this, plan); stop = !plan.optBoolean("on", false); }
                    /* v12.5: the server names the trip this driver is on → the trip recorder starts by itself (app closed) */
                    JSONObject trip = root.optJSONObject("trip");
                    if (trip != null) TripTrackService.startFor(getApplicationContext(), url, token, trip.optString("id", ""));
                } catch (Exception ignored) { }
            } else if (code == 403) {
                p.edit().putBoolean("off", true).remove("pending").apply();
                synchronized (lock) { pending = new JSONArray(); }
                stop = true;
            }
        } catch (Exception ignored) {
        } finally {
            if (con != null) con.disconnect();
            synchronized (lock) { sending = false; }
        }
        if (stop) finish();
    }

    private void finish() {
        running = false;
        try { if (fused != null && callback != null) fused.removeLocationUpdates(callback); } catch (Exception ignored) { }
        if (handler != null) handler.removeCallbacks(tick);
        try { ServiceCompat.stopForeground(this, ServiceCompat.STOP_FOREGROUND_REMOVE); } catch (Exception ignored) { }
        stopSelf();
    }

    @Override
    public void onDestroy() {
        running = false;
        try { if (fused != null && callback != null) fused.removeLocationUpdates(callback); } catch (Exception ignored) { }
        if (handler != null) handler.removeCallbacksAndMessages(null);
        if (thread != null) thread.quitSafely();
        super.onDestroy();
    }
}
