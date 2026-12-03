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

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
import java.util.TimeZone;

/**
 * Ninety v11.24 — the route of a trip the driver started, recorded by the phone itself (not the web view), with a visible
 * notification while it runs. A point every ~5 s, sent to the factory server (Edge geo-ping, action «trip») every 30 s.
 * It stops when the app says so, when the server answers that the trip is over, or after 14 hours.
 * v12.5 (3 Dec 2026, «لوكيشن العربيات لحظي زي أوبر»): besides the 30-second batch (the trip's path), the newest point alone goes
 * to the server every ~5 s (action «live» — the vehicle map reads it), and the recorder can be started for the driver's running
 * trip with the app closed (startFor — from the 10-minute place answer or a geofence event, when the server names the trip).
 */
public class TripTrackService extends Service {
    static final String PREFS = "nf_trip";
    static final String ACTION_STOP = "app.ninety.geofence.TRIP_STOP";
    static final String CHANNEL = "ninety_trip";
    static final int NOTE_ID = 47112;
    static final int MAX_PENDING = 900;
    static final long FLUSH_MS = 30_000L;
    static final long MAX_RUN_MS = 14L * 3600_000L;
    static final long LIVE_MS = 5_000L;
    static volatile boolean running = false;

    private FusedLocationProviderClient fused;
    private LocationCallback callback;
    private HandlerThread thread;
    private Handler handler;
    private final Object lock = new Object();
    private JSONArray pending = new JSONArray();
    private boolean flushing = false;
    /** v12.5: the newest fix, what was sent last as «live», and how often (0 = the server turned it off) */
    private volatile JSONObject lastPt = null;
    private String liveSentAt = "";
    private volatile long liveMs = LIVE_MS;
    private boolean liveOn = false;

    static SharedPreferences prefs(Context c) { return c.getSharedPreferences(PREFS, Context.MODE_PRIVATE); }

    static boolean hasLocation(Context c) {
        return ContextCompat.checkSelfPermission(c, Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED
                || ContextCompat.checkSelfPermission(c, Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED;
    }

    /** Android 10+: recording that starts with the app closed needs «Allow all the time». */
    static boolean hasBackground(Context c) {
        if (!hasLocation(c)) return false;
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) return true;
        return ContextCompat.checkSelfPermission(c, Manifest.permission.ACCESS_BACKGROUND_LOCATION) == PackageManager.PERMISSION_GRANTED;
    }

    /**
     * v12.5 — the server said this driver's trip is running: record it without waiting for him to open the app.
     * Already recording that trip → nothing. The phone refuses a start from the background → one quiet reminder to open the app
     * (opening it starts the recorder, as before). Never throws.
     */
    static boolean startFor(Context c, String url, String token, String tripId) {
        try {
            if (c == null || url == null || token == null || tripId == null || tripId.isEmpty()) return false;
            SharedPreferences p = prefs(c);
            if (running && tripId.equals(p.getString("tripId", null))) return true;
            if (!hasBackground(c)) { remind(c, tripId); return false; }
            String oldTrip = p.getString("tripId", null), oldUrl = p.getString("url", null), oldToken = p.getString("token", null);
            long oldSince = p.getLong("since", 0L);
            p.edit().putString("url", url).putString("token", token).putString("tripId", tripId).putLong("since", System.currentTimeMillis()).apply();
            try {
                ContextCompat.startForegroundService(c, new Intent(c, TripTrackService.class));
                return true;
            } catch (Exception e) {
                SharedPreferences.Editor ed = p.edit();
                if (running && oldTrip != null) ed.putString("tripId", oldTrip).putLong("since", oldSince); else ed.remove("tripId").remove("since");
                if (oldUrl != null) ed.putString("url", oldUrl);
                if (oldToken != null) ed.putString("token", oldToken);
                ed.apply();
                remind(c, tripId);
                return false;
            }
        } catch (Exception e) {
            return false;
        }
    }

    /** one reminder per trip: «open Ninety so the route is recorded» (tapping it opens the app). */
    private static void remind(Context c, String tripId) {
        try {
            SharedPreferences p = prefs(c);
            if (tripId.equals(p.getString("reminded", null))) return;
            p.edit().putString("reminded", tripId).apply();
            NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm == null) return;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && nm.getNotificationChannel(CHANNEL) == null) {
                NotificationChannel ch = new NotificationChannel(CHANNEL, "Trip route", NotificationManager.IMPORTANCE_LOW);
                ch.setShowBadge(false);
                nm.createNotificationChannel(ch);
            }
            PendingIntent open = null;
            Intent li = c.getPackageManager().getLaunchIntentForPackage(c.getPackageName());
            if (li != null) {
                int fl = PendingIntent.FLAG_UPDATE_CURRENT;
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) fl |= PendingIntent.FLAG_IMMUTABLE;
                open = PendingIntent.getActivity(c, 2, li, fl);
            }
            boolean en = !"ar".equals(Locale.getDefault().getLanguage());
            NotificationCompat.Builder b = new NotificationCompat.Builder(c, CHANNEL)
                    .setSmallIcon(android.R.drawable.ic_menu_mylocation)
                    .setContentTitle("Ninety")
                    .setContentText(en ? "Your trip is running — open Ninety so the route is recorded" : "مشوارك شغّال — افتح Ninety عشان خط السير يتسجّل")
                    .setAutoCancel(true)
                    .setOnlyAlertOnce(true)
                    .setPriority(NotificationCompat.PRIORITY_DEFAULT);
            if (open != null) b.setContentIntent(open);
            nm.notify(NOTE_ID + 1, b.build());
        } catch (Exception ignored) { }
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
        thread = new HandlerThread("nf-trip");
        thread.start();
        handler = new Handler(thread.getLooper());
        try { pending = new JSONArray(prefs(this).getString("pending", "[]")); } catch (Exception e) { pending = new JSONArray(); }
    }

    private Notification note() {
        NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && nm != null && nm.getNotificationChannel(CHANNEL) == null) {
            NotificationChannel ch = new NotificationChannel(CHANNEL, "Trip route", NotificationManager.IMPORTANCE_LOW);
            ch.setShowBadge(false);
            nm.createNotificationChannel(ch);
        }
        PendingIntent open = null;
        try {
            Intent li = getPackageManager().getLaunchIntentForPackage(getPackageName());
            if (li != null) {
                int fl = PendingIntent.FLAG_UPDATE_CURRENT;
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) fl |= PendingIntent.FLAG_IMMUTABLE;
                open = PendingIntent.getActivity(this, 0, li, fl);
            }
        } catch (Exception ignored) { }
        NotificationCompat.Builder b = new NotificationCompat.Builder(this, CHANNEL)
                .setSmallIcon(android.R.drawable.ic_menu_mylocation)
                .setContentTitle("Ninety")
                .setContentText("المشوار شغّال — بنسجّل خط السير")
                .setOngoing(true)
                .setOnlyAlertOnce(true)
                .setPriority(NotificationCompat.PRIORITY_LOW)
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
        if (intent != null && ACTION_STOP.equals(intent.getAction())) {
            finish(true);
            return START_NOT_STICKY;
        }
        SharedPreferences p = prefs(this);
        long since = p.getLong("since", 0L);
        if (!fg || p.getString("tripId", null) == null || p.getString("url", null) == null || p.getString("token", null) == null
                || !hasLocation(this) || (since > 0 && System.currentTimeMillis() - since > MAX_RUN_MS)) {
            finish(false);
            return START_NOT_STICKY;
        }
        if (!running) startUpdates();
        /* not sticky: a restart by the system from the background may not start a location service on newer Android — the app restarts it when opened */
        return START_NOT_STICKY;
    }

    @SuppressLint("MissingPermission")
    private void startUpdates() {
        try {
            fused = LocationServices.getFusedLocationProviderClient(this);
            LocationRequest req = new LocationRequest.Builder(Priority.PRIORITY_HIGH_ACCURACY, 5000L)
                    .setMinUpdateIntervalMillis(3000L)
                    .setMinUpdateDistanceMeters(0f)
                    .setWaitForAccurateLocation(false)
                    .build();
            callback = new LocationCallback() {
                @Override
                public void onLocationResult(LocationResult r) {
                    if (r == null) return;
                    for (Location l : r.getLocations()) add(l);
                }
            };
            fused.requestLocationUpdates(req, callback, thread.getLooper());
            running = true;
            handler.postDelayed(tick, FLUSH_MS);
            liveSchedule();
        } catch (Exception e) {
            finish(false);
        }
    }

    /** v12.5: the «live» point every liveMs while recording (one timer at most). Service thread or main — only posts. */
    private void liveSchedule() {
        if (liveOn || liveMs <= 0 || !running || handler == null) return;
        liveOn = true;
        handler.postDelayed(liveTick, liveMs);
    }

    private final Runnable liveTick = new Runnable() {
        @Override
        public void run() {
            liveOn = false;
            if (!running) return;
            live();
            liveSchedule();
        }
    };

    /** the newest fix alone → the server (the vehicle map). Nothing new since the last one → nothing is sent. Runs on the service thread. */
    private void live() {
        JSONObject pt = lastPt;
        if (pt == null) return;
        String at = pt.optString("at", "");
        if (at.isEmpty() || at.equals(liveSentAt)) return;
        SharedPreferences p = prefs(this);
        String url = p.getString("url", null), token = p.getString("token", null), tripId = p.getString("tripId", null);
        if (url == null || token == null || tripId == null) return;
        boolean stop = false, denied = false;
        HttpURLConnection con = null;
        try {
            JSONObject b = new JSONObject();
            b.put("action", "live"); b.put("token", token); b.put("tripId", tripId); b.put("pt", pt);
            con = (HttpURLConnection) new URL(url).openConnection();
            con.setRequestMethod("POST"); con.setConnectTimeout(6000); con.setReadTimeout(6000); con.setDoOutput(true);
            con.setRequestProperty("content-type", "application/json");
            try (OutputStream os = con.getOutputStream()) { os.write(b.toString().getBytes(StandardCharsets.UTF_8)); }
            int code = con.getResponseCode();
            if (code == 200) {
                liveSentAt = at;
                String body = "";
                try (InputStream is = con.getInputStream(); ByteArrayOutputStream bo = new ByteArrayOutputStream()) {
                    byte[] buf = new byte[2048]; int n;
                    while ((n = is.read(buf)) > 0) bo.write(buf, 0, n);
                    body = bo.toString("UTF-8");
                } catch (Exception ignored) { }
                try { JSONObject r = new JSONObject(body); stop = r.optBoolean("stop", false); liveRate(r); } catch (Exception ignored) { }
            } else if (code == 403) {
                denied = true;
            } else if (code == 400) {
                liveMs = 0; /* a server that does not know «live»: the 30-second batch goes on as before */
            }
        } catch (Exception ignored) {
        } finally {
            if (con != null) con.disconnect();
        }
        if (denied) finish(false); else if (stop) finish(true);
    }

    /** the server may slow the live point down or turn it off: { live: seconds } (0 = off, 3…120). */
    private void liveRate(JSONObject r) {
        try {
            if (r == null || !r.has("live")) return;
            long sec = r.optLong("live", LIVE_MS / 1000L);
            liveMs = sec <= 0 ? 0L : Math.max(3L, Math.min(120L, sec)) * 1000L;
        } catch (Exception ignored) { }
    }

    private final Runnable tick = new Runnable() {
        @Override
        public void run() {
            SharedPreferences p = prefs(TripTrackService.this);
            long since = p.getLong("since", 0L);
            if (since > 0 && System.currentTimeMillis() - since > MAX_RUN_MS) { finish(true); return; }
            flush(false);
            if (running) handler.postDelayed(this, FLUSH_MS);
        }
    };

    private void add(Location l) {
        try {
            JSONObject o = new JSONObject();
            o.put("lat", Math.round(l.getLatitude() * 1e6) / 1e6);
            o.put("lng", Math.round(l.getLongitude() * 1e6) / 1e6);
            o.put("at", iso(l.getTime() > 0 ? l.getTime() : System.currentTimeMillis()));
            if (l.hasAccuracy()) o.put("acc", Math.round(l.getAccuracy()));
            if (l.hasSpeed()) o.put("kmh", Math.round(l.getSpeed() * 3.6));
            lastPt = o;
            synchronized (lock) {
                pending.put(o);
                if (pending.length() > MAX_PENDING) {
                    JSONArray cut = new JSONArray();
                    for (int i = pending.length() - MAX_PENDING; i < pending.length(); i++) cut.put(pending.get(i));
                    pending = cut;
                }
                prefs(this).edit().putString("pending", pending.toString()).apply();
            }
        } catch (Exception ignored) { }
    }

    /** sends what is waiting; on «stop» from the server the service ends. Runs on the service thread. */
    private void flush(boolean last) {
        JSONArray batch;
        synchronized (lock) {
            if (flushing || pending.length() == 0) { if (last) prefs(this).edit().remove("pending").apply(); return; }
            flushing = true;
            batch = pending;
        }
        SharedPreferences p = prefs(this);
        String url = p.getString("url", null), token = p.getString("token", null), tripId = p.getString("tripId", null);
        boolean stop = false;
        HttpURLConnection con = null;
        try {
            if (url == null || token == null || tripId == null) return;
            JSONObject b = new JSONObject();
            b.put("action", "trip"); b.put("token", token); b.put("tripId", tripId); b.put("pts", batch); b.put("last", last);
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
                    p.edit().putString("pending", pending.toString()).apply();
                }
                try { JSONObject r = new JSONObject(body); stop = r.optBoolean("stop", false); liveRate(r); } catch (Exception ignored) { }
            } else if (code == 403) {
                stop = true;
            }
        } catch (Exception ignored) {
        } finally {
            if (con != null) con.disconnect();
            synchronized (lock) { flushing = false; }
        }
        if (stop && !last) finish(false);
        else if (!last) liveSchedule();
    }

    private void finish(boolean sendLast) {
        final boolean wasRunning = running;
        running = false;
        try { if (fused != null && callback != null) fused.removeLocationUpdates(callback); } catch (Exception ignored) { }
        if (handler != null) { handler.removeCallbacks(tick); handler.removeCallbacks(liveTick); }
        Runnable end = () -> {
            if (sendLast && wasRunning) flush(true);
            prefs(this).edit().remove("tripId").remove("since").apply();
            try { ServiceCompat.stopForeground(this, ServiceCompat.STOP_FOREGROUND_REMOVE); } catch (Exception ignored) { }
            stopSelf();
        };
        if (handler != null) handler.post(end); else end.run();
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
