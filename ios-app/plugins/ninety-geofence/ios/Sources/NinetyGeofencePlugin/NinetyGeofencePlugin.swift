// Ninety — native geofence (v8.14, brief claude/geofence-brief.md). iPhone: region monitoring (CLCircularRegion) — iOS relaunches the
// app in the background on enter / exit even when it was closed; the event goes to the factory server (Edge geo-ping) with a device token.
// JS: Capacitor.Plugins.NinetyGeofence.status() · .request() · .setup({ url, token, regions: [{ id, lat, lng, radius }] }) · .clear()
// v11.24 .tripStart / .tripStop / .tripStatus · v11.298 .workStart({ url, token, plan }) / .workStop() / .workStatus()
import Foundation
import CoreLocation
import UIKit
import Capacitor

final class NinetyGeoCore: NSObject, CLLocationManagerDelegate {
    static let shared = NinetyGeoCore()
    let manager = CLLocationManager()
    var pendingAuth: ((CLAuthorizationStatus) -> Void)?
    private let ud = UserDefaults.standard

    override init() {
        super.init()
        manager.delegate = self
        manager.allowsBackgroundLocationUpdates = false
    }

    var url: String? { ud.string(forKey: "nf.geo.url") }
    var token: String? { ud.string(forKey: "nf.geo.token") }
    var regionsJSON: String { ud.string(forKey: "nf.geo.regions") ?? "[]" }

    func status() -> CLAuthorizationStatus { manager.authorizationStatus }

    func save(url: String, token: String, regions: [[String: Any]]) {
        ud.set(url, forKey: "nf.geo.url"); ud.set(token, forKey: "nf.geo.token")
        if let d = try? JSONSerialization.data(withJSONObject: regions), let s = String(data: d, encoding: .utf8) { ud.set(s, forKey: "nf.geo.regions") }
    }

    @discardableResult
    func register() -> Int {
        for r in manager.monitoredRegions where r.identifier.hasPrefix("nf.") { manager.stopMonitoring(for: r) }
        guard CLLocationManager.isMonitoringAvailable(for: CLCircularRegion.self),
              let d = regionsJSON.data(using: .utf8),
              let arr = (try? JSONSerialization.jsonObject(with: d)) as? [[String: Any]] else { return 0 }
        var n = 0
        for r in arr.prefix(18) {
            guard let lat = r["lat"] as? Double, let lng = r["lng"] as? Double else { continue }
            let rad = max(100.0, min((r["radius"] as? Double) ?? 200.0, manager.maximumRegionMonitoringDistance))
            let id = "nf." + ((r["id"] as? String) ?? "factory")
            let reg = CLCircularRegion(center: CLLocationCoordinate2D(latitude: lat, longitude: lng), radius: rad, identifier: id)
            reg.notifyOnEntry = true; reg.notifyOnExit = true
            manager.startMonitoring(for: reg)
            n += 1
        }
        return n
    }

    func clear() {
        for r in manager.monitoredRegions where r.identifier.hasPrefix("nf.") { manager.stopMonitoring(for: r) }
        ["nf.geo.url", "nf.geo.token", "nf.geo.regions"].forEach { ud.removeObject(forKey: $0) }
    }

    func send(_ ev: String, _ region: String) {
        guard let u = url, let t = token, let target = URL(string: u) else { return }
        var bg: UIBackgroundTaskIdentifier = .invalid
        bg = UIApplication.shared.beginBackgroundTask { UIApplication.shared.endBackgroundTask(bg); bg = .invalid }
        var req = URLRequest(url: target, timeoutInterval: 20)
        req.httpMethod = "POST"; req.setValue("application/json", forHTTPHeaderField: "content-type")
        req.httpBody = try? JSONSerialization.data(withJSONObject: ["action": "event", "token": t, "ev": ev, "region": region, "at": Date().timeIntervalSince1970 * 1000])
        URLSession.shared.dataTask(with: req) { _, _, _ in
            if bg != .invalid { UIApplication.shared.endBackgroundTask(bg); bg = .invalid }
        }.resume()
    }

    func locationManager(_ manager: CLLocationManager, didEnterRegion region: CLRegion) {
        guard region.identifier.hasPrefix("nf.") else { return }
        send("enter", String(region.identifier.dropFirst(3)))
    }

    func locationManager(_ manager: CLLocationManager, didExitRegion region: CLRegion) {
        guard region.identifier.hasPrefix("nf.") else { return }
        send("exit", String(region.identifier.dropFirst(3)))
    }

    func locationManagerDidChangeAuthorization(_ manager: CLLocationManager) {
        if let cb = pendingAuth, manager.authorizationStatus != .notDetermined { pendingAuth = nil; cb(manager.authorizationStatus) }
    }
}


// v11.24 — the route of a trip the driver started, recorded by the phone itself while it is locked (blue location indicator).
// A point every ~10 m, sent to the factory server (Edge geo-ping, action «trip») every 30 s. Stops on tripStop, when the
// server answers that the trip is over, or after 14 hours.
final class NinetyTripCore: NSObject, CLLocationManagerDelegate {
    static let shared = NinetyTripCore()
    let manager = CLLocationManager()
    private let ud = UserDefaults.standard
    private var buf: [[String: Any]] = []
    private var timer: Timer?
    private var sending = false
    private let fmt: ISO8601DateFormatter = {
        let f = ISO8601DateFormatter()
        f.formatOptions = [.withInternetDateTime, .withFractionalSeconds]
        return f
    }()

    override init() {
        super.init()
        manager.delegate = self
        manager.desiredAccuracy = kCLLocationAccuracyBest
        manager.distanceFilter = 10
        manager.activityType = .automotiveNavigation
        manager.pausesLocationUpdatesAutomatically = false
        if let a = ud.array(forKey: "nf.trip.buf") as? [[String: Any]] { buf = a }
    }

    var tripId: String? { ud.string(forKey: "nf.trip.id") }
    var running: Bool { tripId != nil && timer != nil }

    private func authorized() -> Bool {
        let s = manager.authorizationStatus
        return s == .authorizedAlways || s == .authorizedWhenInUse
    }

    func start(url: String, token: String, tripId: String) -> Bool {
        guard authorized() else { return false }
        let same = self.tripId == tripId
        ud.set(url, forKey: "nf.trip.url"); ud.set(token, forKey: "nf.trip.token"); ud.set(tripId, forKey: "nf.trip.id")
        if !same || ud.object(forKey: "nf.trip.since") == nil { ud.set(Date().timeIntervalSince1970, forKey: "nf.trip.since") }
        begin()
        return true
    }

    /// after the app was relaunched while a trip was running
    func resumeIfNeeded() {
        guard tripId != nil, timer == nil else { return }
        if expired() || !authorized() { stop(sendLast: false); return }
        begin()
    }

    private func expired() -> Bool {
        let since = ud.double(forKey: "nf.trip.since")
        return since > 0 && Date().timeIntervalSince1970 - since > 14 * 3600
    }

    private func begin() {
        manager.allowsBackgroundLocationUpdates = true
        manager.showsBackgroundLocationIndicator = true
        manager.startUpdatingLocation()
        if timer == nil {
            timer = Timer.scheduledTimer(withTimeInterval: 30, repeats: true) { [weak self] _ in
                guard let self = self else { return }
                if self.expired() { self.stop(sendLast: true); return }
                self.flush(last: false)
            }
        }
    }

    func stop(sendLast: Bool) {
        timer?.invalidate(); timer = nil
        manager.stopUpdatingLocation()
        manager.allowsBackgroundLocationUpdates = false
        if sendLast { flush(last: true) }
        ud.removeObject(forKey: "nf.trip.id"); ud.removeObject(forKey: "nf.trip.since")
    }

    func locationManager(_ manager: CLLocationManager, didUpdateLocations locations: [CLLocation]) {
        for l in locations where l.horizontalAccuracy >= 0 {
            var o: [String: Any] = [
                "lat": (l.coordinate.latitude * 1e6).rounded() / 1e6,
                "lng": (l.coordinate.longitude * 1e6).rounded() / 1e6,
                "at": fmt.string(from: l.timestamp),
                "acc": Int(l.horizontalAccuracy.rounded())
            ]
            if l.speed >= 0 { o["kmh"] = Int((l.speed * 3.6).rounded()) }
            buf.append(o)
        }
        if buf.count > 900 { buf = Array(buf.suffix(900)) }
        ud.set(buf, forKey: "nf.trip.buf")
        if buf.count >= 40 { flush(last: false) }
    }

    func locationManager(_ manager: CLLocationManager, didFailWithError error: Error) { }

    func flush(last: Bool) {
        guard !sending, !buf.isEmpty,
              let u = ud.string(forKey: "nf.trip.url"), let t = ud.string(forKey: "nf.trip.token"),
              let target = URL(string: u) else { return }
        let id = ud.string(forKey: "nf.trip.id") ?? ud.string(forKey: "nf.trip.last") ?? ""
        if id.isEmpty { return }
        ud.set(id, forKey: "nf.trip.last")
        let batch = buf
        sending = true
        var bg: UIBackgroundTaskIdentifier = .invalid
        bg = UIApplication.shared.beginBackgroundTask { UIApplication.shared.endBackgroundTask(bg); bg = .invalid }
        var req = URLRequest(url: target, timeoutInterval: 20)
        req.httpMethod = "POST"; req.setValue("application/json", forHTTPHeaderField: "content-type")
        req.httpBody = try? JSONSerialization.data(withJSONObject: ["action": "trip", "token": t, "tripId": id, "pts": batch, "last": last])
        URLSession.shared.dataTask(with: req) { data, resp, _ in
            DispatchQueue.main.async {
                self.sending = false
                let code = (resp as? HTTPURLResponse)?.statusCode ?? 0
                var stop = code == 403
                if code == 200 {
                    self.buf = Array(self.buf.dropFirst(min(batch.count, self.buf.count)))
                    self.ud.set(self.buf, forKey: "nf.trip.buf")
                    if let d = data, let j = (try? JSONSerialization.jsonObject(with: d)) as? [String: Any], (j["stop"] as? Bool) == true { stop = true }
                }
                if stop && !last && self.tripId != nil { self.stop(sendLast: false) }
                if bg != .invalid { UIApplication.shared.endBackgroundTask(bg); bg = .invalid }
            }
        }.resume()
    }
}

// v11.298 — «اللوكيشن كل 10 دقايق» (owner 1 Dec 2026), the iPhone way: iOS does not let an app wake itself every 10 minutes, so the
// phone sends its approximate place when it MOVES — leaving a 150 m circle around the last place, or the system's «significant change»
// (cell towers, almost no battery) — plus whenever the app is opened. No GPS, no blue bar. Only inside the work window the server gave
// (Edge geo-ping action «ping»; the answer carries the next window). Standing still = no new point (the last place stays true).
final class NinetyWorkCore: NSObject, CLLocationManagerDelegate {
    static let shared = NinetyWorkCore()
    let manager = CLLocationManager()
    private let ud = UserDefaults.standard
    private var buf: [[String: Any]] = []
    private var sending = false
    private let fmt: ISO8601DateFormatter = {
        let f = ISO8601DateFormatter()
        f.formatOptions = [.withInternetDateTime, .withFractionalSeconds]
        return f
    }()
    static let hereId = "nfw.here"

    override init() {
        super.init()
        manager.delegate = self
        manager.desiredAccuracy = kCLLocationAccuracyHundredMeters
        manager.allowsBackgroundLocationUpdates = false
        if let a = ud.array(forKey: "nf.work.buf") as? [[String: Any]] { buf = a }
    }

    var enabled: Bool { ud.string(forKey: "nf.work.token") != nil && !ud.bool(forKey: "nf.work.off") }
    private func ms(_ k: String) -> Double { ud.double(forKey: k) }

    /// inside the window the server gave last; a stale plan (another day) → a local guess 08:45–21:00 until the server answers
    func inWindow() -> Bool {
        guard enabled else { return false }
        let now = Date().timeIntervalSince1970 * 1000
        let from = ms("nf.work.from"), until = ms("nf.work.until"), next = ms("nf.work.next")
        if until > 0 && now < until && now >= from - 15 * 60_000 { return true }
        if next > now { return false }
        let c = Calendar.current.dateComponents([.hour, .minute], from: Date())
        let m = (c.hour ?? 0) * 60 + (c.minute ?? 0)
        return m >= 8 * 60 + 45 && m < 21 * 60
    }

    func savePlan(_ p: [String: Any]?) {
        guard let p = p else { return }
        let num: (String) -> Double = { k in (p[k] as? NSNumber)?.doubleValue ?? 0 }
        ud.set(num("from"), forKey: "nf.work.from"); ud.set(num("until"), forKey: "nf.work.until"); ud.set(num("next"), forKey: "nf.work.next")
    }

    func start(url: String, token: String, plan: [String: Any]?) {
        ud.set(url, forKey: "nf.work.url"); ud.set(token, forKey: "nf.work.token"); ud.set(false, forKey: "nf.work.off")
        savePlan(plan)
        resume()
        if inWindow() && manager.authorizationStatus == .authorizedAlways { manager.requestLocation() }
    }

    /// at launch (also a background relaunch by iOS for a significant change / leaving the circle)
    func resume() {
        guard enabled, manager.authorizationStatus == .authorizedAlways,
              CLLocationManager.significantLocationChangeMonitoringAvailable() else { return }
        manager.startMonitoringSignificantLocationChanges()
    }

    func stop() {
        manager.stopMonitoringSignificantLocationChanges()
        for r in manager.monitoredRegions where r.identifier == NinetyWorkCore.hereId { manager.stopMonitoring(for: r) }
        ud.set(true, forKey: "nf.work.off"); buf = []; ud.removeObject(forKey: "nf.work.buf")
    }

    private func setHere(_ l: CLLocation) {
        guard CLLocationManager.isMonitoringAvailable(for: CLCircularRegion.self) else { return }
        for r in manager.monitoredRegions where r.identifier == NinetyWorkCore.hereId { manager.stopMonitoring(for: r) }
        let reg = CLCircularRegion(center: l.coordinate, radius: max(150, min(l.horizontalAccuracy, 400)), identifier: NinetyWorkCore.hereId)
        reg.notifyOnEntry = false; reg.notifyOnExit = true
        manager.startMonitoring(for: reg)
    }

    func locationManager(_ manager: CLLocationManager, didUpdateLocations locations: [CLLocation]) {
        guard enabled, let l = locations.last, l.horizontalAccuracy >= 0 else { return }
        setHere(l)
        guard inWindow() else { return }
        let last = ud.double(forKey: "nf.work.lastAt")
        let now = Date().timeIntervalSince1970
        if now - last < 240 && !ud.bool(forKey: "nf.work.force") { return }
        ud.set(false, forKey: "nf.work.force"); ud.set(now, forKey: "nf.work.lastAt")
        buf.append([
            "lat": (l.coordinate.latitude * 1e5).rounded() / 1e5,
            "lng": (l.coordinate.longitude * 1e5).rounded() / 1e5,
            "at": fmt.string(from: abs(l.timestamp.timeIntervalSinceNow) < 900 ? l.timestamp : Date()),
            "acc": Int(l.horizontalAccuracy.rounded()),
            "src": "i"
        ])
        if buf.count > 200 { buf = Array(buf.suffix(200)) }
        ud.set(buf, forKey: "nf.work.buf")
        flush()
    }

    func locationManager(_ manager: CLLocationManager, didExitRegion region: CLRegion) {
        guard region.identifier == NinetyWorkCore.hereId, enabled else { return }
        ud.set(true, forKey: "nf.work.force")
        manager.requestLocation()
    }

    func locationManager(_ manager: CLLocationManager, didFailWithError error: Error) { }

    func locationManagerDidChangeAuthorization(_ manager: CLLocationManager) {
        if manager.authorizationStatus == .authorizedAlways { resume() }
    }

    func flush() {
        guard !sending, !buf.isEmpty,
              let u = ud.string(forKey: "nf.work.url"), let t = ud.string(forKey: "nf.work.token"),
              let target = URL(string: u) else { return }
        let batch = buf
        sending = true
        var bg: UIBackgroundTaskIdentifier = .invalid
        bg = UIApplication.shared.beginBackgroundTask { UIApplication.shared.endBackgroundTask(bg); bg = .invalid }
        var req = URLRequest(url: target, timeoutInterval: 20)
        req.httpMethod = "POST"; req.setValue("application/json", forHTTPHeaderField: "content-type")
        req.httpBody = try? JSONSerialization.data(withJSONObject: ["action": "ping", "token": t, "pts": batch, "plat": "ios"])
        URLSession.shared.dataTask(with: req) { data, resp, _ in
            DispatchQueue.main.async {
                self.sending = false
                let code = (resp as? HTTPURLResponse)?.statusCode ?? 0
                if code == 200 {
                    self.buf = Array(self.buf.dropFirst(min(batch.count, self.buf.count)))
                    self.ud.set(self.buf, forKey: "nf.work.buf")
                    if let d = data, let j = (try? JSONSerialization.jsonObject(with: d)) as? [String: Any] { self.savePlan(j["plan"] as? [String: Any]) }
                } else if code == 403 {
                    self.stop()
                }
                if bg != .invalid { UIApplication.shared.endBackgroundTask(bg); bg = .invalid }
            }
        }.resume()
    }
}

@objc(NinetyGeofencePlugin)
public class NinetyGeofencePlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "NinetyGeofencePlugin"
    public let jsName = "NinetyGeofence"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "status", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "request", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setup", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "clear", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "tripStart", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "tripStop", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "tripStatus", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "workStart", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "workStop", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "workStatus", returnType: CAPPluginReturnPromise)
    ]

    override public func load() {
        // the shared core owns the CLLocationManager delegate from launch, so a background relaunch on a region event is handled
        _ = NinetyGeoCore.shared
        DispatchQueue.main.async { NinetyTripCore.shared.resumeIfNeeded(); NinetyWorkCore.shared.resume() }
    }

    private func st() -> [String: Any] {
        let s = NinetyGeoCore.shared.status()
        return ["location": s == .authorizedAlways || s == .authorizedWhenInUse, "background": s == .authorizedAlways,
                "regions": NinetyGeoCore.shared.regionsJSON, "platform": "ios"]
    }

    @objc func status(_ call: CAPPluginCall) { call.resolve(st()) }

    @objc func request(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            let core = NinetyGeoCore.shared
            let s = core.status()
            if s == .authorizedAlways { core.register(); call.resolve(self.st()); return }
            core.pendingAuth = { _ in
                if core.status() == .authorizedWhenInUse {
                    core.pendingAuth = { _ in core.register(); call.resolve(self.st()) }
                    core.manager.requestAlwaysAuthorization()
                    DispatchQueue.main.asyncAfter(deadline: .now() + 8) { if core.pendingAuth != nil { core.pendingAuth = nil; core.register(); call.resolve(self.st()) } }
                    return
                }
                core.register(); call.resolve(self.st())
            }
            if s == .notDetermined { core.manager.requestWhenInUseAuthorization() } else { core.manager.requestAlwaysAuthorization() }
            DispatchQueue.main.asyncAfter(deadline: .now() + 30) { if core.pendingAuth != nil { core.pendingAuth = nil; call.resolve(self.st()) } }
        }
    }

    @objc func setup(_ call: CAPPluginCall) {
        guard let url = call.getString("url"), let token = call.getString("token") else { call.reject("url / token missing"); return }
        let regions: [[String: Any]] = (call.getArray("regions") ?? []).compactMap { $0 as? [String: Any] }
        DispatchQueue.main.async {
            NinetyGeoCore.shared.save(url: url, token: token, regions: regions)
            var o = self.st(); o["registered"] = NinetyGeoCore.shared.register()
            call.resolve(o)
        }
    }

    @objc func tripStart(_ call: CAPPluginCall) {
        guard let url = call.getString("url"), let token = call.getString("token"), let tripId = call.getString("tripId") else { call.reject("url / token / tripId missing"); return }
        DispatchQueue.main.async {
            if NinetyTripCore.shared.start(url: url, token: token, tripId: tripId) { call.resolve(["running": true, "tripId": tripId]) } else { call.reject("no-location") }
        }
    }

    @objc func tripStop(_ call: CAPPluginCall) {
        DispatchQueue.main.async { NinetyTripCore.shared.stop(sendLast: true); call.resolve(["running": false]) }
    }

    @objc func tripStatus(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            let c = NinetyTripCore.shared
            var o: [String: Any] = ["running": c.running, "platform": "ios"]
            if let t = c.tripId { o["tripId"] = t }
            call.resolve(o)
        }
    }

    @objc func clear(_ call: CAPPluginCall) {
        DispatchQueue.main.async { NinetyWorkCore.shared.stop(); NinetyGeoCore.shared.clear(); call.resolve(self.st()) }
    }

    // v11.298 — the 10-minute place in the work window (NinetyWorkCore)
    @objc func workStart(_ call: CAPPluginCall) {
        guard let url = call.getString("url"), let token = call.getString("token") else { call.reject("url / token missing"); return }
        let plan = call.options["plan"] as? [String: Any]
        DispatchQueue.main.async { NinetyWorkCore.shared.start(url: url, token: token, plan: plan); call.resolve(self.workSt()) }
    }

    @objc func workStop(_ call: CAPPluginCall) {
        DispatchQueue.main.async { NinetyWorkCore.shared.stop(); call.resolve(self.workSt()) }
    }

    @objc func workStatus(_ call: CAPPluginCall) {
        DispatchQueue.main.async { call.resolve(self.workSt()) }
    }

    private func workSt() -> [String: Any] {
        let w = NinetyWorkCore.shared; let ud = UserDefaults.standard
        return ["running": w.enabled && w.inWindow(), "enabled": w.enabled, "from": ud.double(forKey: "nf.work.from"), "until": ud.double(forKey: "nf.work.until"),
                "next": ud.double(forKey: "nf.work.next"), "lastAt": ud.double(forKey: "nf.work.lastAt") * 1000,
                "pending": (ud.array(forKey: "nf.work.buf") ?? []).count, "background": w.manager.authorizationStatus == .authorizedAlways, "platform": "ios"]
    }
}
