package com.gzarena.app;

import android.content.res.AssetManager;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.InputStream;
import java.net.Inet4Address;
import java.net.InetAddress;
import java.net.NetworkInterface;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import android.os.PowerManager;
import android.net.wifi.WifiManager;
import android.view.WindowManager;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.net.DhcpInfo;
import java.net.HttpURLConnection;
import java.net.URL;

/** جسر Capacitor لسيرفر الشبكة المحلية (LanHub). الأسماء على JS: window.Capacitor.Plugins.LanHost */
@CapacitorPlugin(name = "LanHost")
public class LanHostPlugin extends Plugin {
    private static LanHub hub;

    private static List<String> localIps() {
        List<String> hot = new ArrayList<>(), other = new ArrayList<>();
        try {
            for (NetworkInterface ni : Collections.list(NetworkInterface.getNetworkInterfaces())) {
                if (!ni.isUp() || ni.isLoopback()) continue;
                for (InetAddress a : Collections.list(ni.getInetAddresses())) {
                    if (!(a instanceof Inet4Address) || a.isLoopbackAddress()) continue;
                    String n = ni.getName().toLowerCase(), ip = a.getHostAddress();
                    if (n.startsWith("ap") || n.startsWith("swlan") || n.startsWith("wlan1") || ip.startsWith("192.168.43.") || ip.startsWith("172.20.10.")) hot.add(ip);
                    else if (n.startsWith("wlan") || n.startsWith("eth")) other.add(ip);
                }
            }
        } catch (Exception ignored) {}
        hot.addAll(other);
        return hot;
    }

    private JSObject info(boolean on) {
        JSObject o = new JSObject();
        o.put("on", on);
        o.put("port", hub != null ? hub.getPort() : 0);
        JSArray ips = new JSArray();
        for (String ip : localIps()) ips.put(ip);
        o.put("ips", ips);
        return o;
    }

    private PowerManager.WakeLock wl;
    private WifiManager.WifiLock wfl;
    /* الهوست لازم يفضل صاحي (الشاشة + المعالج + الواي فاي) وإلا أندرويد بيجمّد الصفحة والسيرفر وكل اللاعبين بيتفرجوا */
    private void keepAwake(final boolean on) {
        try {
            getActivity().runOnUiThread(new Runnable() { public void run() {
                try {
                    if (on) getActivity().getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                    else getActivity().getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                } catch (Exception ignored) {}
            } });
            if (on) {
                if (wl == null) { PowerManager pm = (PowerManager) getContext().getSystemService(android.content.Context.POWER_SERVICE); wl = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "gzarena:lan"); wl.setReferenceCounted(false); }
                if (!wl.isHeld()) wl.acquire();
                if (wfl == null) { WifiManager wm = (WifiManager) getContext().getApplicationContext().getSystemService(android.content.Context.WIFI_SERVICE); if (wm != null) { wfl = wm.createWifiLock(WifiManager.WIFI_MODE_FULL_HIGH_PERF, "gzarena:lan"); wfl.setReferenceCounted(false); } }
                if (wfl != null && !wfl.isHeld()) wfl.acquire();
            } else {
                if (wl != null && wl.isHeld()) wl.release();
                if (wfl != null && wfl.isHeld()) wfl.release();
            }
        } catch (Exception ignored) {}
    }

    @PluginMethod
    public void start(PluginCall call) {
        try {
            int port = call.getInt("port", 8080);
            if (hub == null || !hub.isRunning()) {
                final AssetManager am = getContext().getAssets();
                hub = new LanHub(port, new LanHub.Assets() {
                    public InputStream open(String p) throws java.io.IOException {
                        try { return am.open("public" + p); } catch (java.io.FileNotFoundException e) { return null; }
                    }
                });
                hub.start();
                keepAwake(true);
            }
            hub.setIps(localIps());
            call.resolve(info(true));
        } catch (Exception e) { call.reject("تعذّر تشغيل السيرفر المحلي: " + e.getMessage()); }
    }

    @PluginMethod
    public void status(PluginCall call) {
        boolean on = hub != null && hub.isRunning();
        if (on) hub.setIps(localIps());
        call.resolve(info(on));
    }

    /* ---------- اللاعب: اكتشاف هوست على الشبكة ---------- */
    private Network wifiNet() {
        try {
            ConnectivityManager cm = (ConnectivityManager) getContext().getSystemService(android.content.Context.CONNECTIVITY_SERVICE);
            if (cm == null) return null;
            for (Network n : cm.getAllNetworks()) {
                NetworkCapabilities c = cm.getNetworkCapabilities(n);
                if (c != null && c.hasTransport(NetworkCapabilities.TRANSPORT_WIFI)) return n;
            }
        } catch (Exception ignored) {}
        return null;
    }
    private static String ipStr(int a) { return (a & 0xff) + "." + ((a >> 8) & 0xff) + "." + ((a >> 16) & 0xff) + "." + ((a >> 24) & 0xff); }
    private List<String> candidates() {
        List<String> c = new ArrayList<>();
        try {
            WifiManager wm = (WifiManager) getContext().getApplicationContext().getSystemService(android.content.Context.WIFI_SERVICE);
            DhcpInfo d = wm != null ? wm.getDhcpInfo() : null;
            if (d != null) {
                if (d.gateway != 0) c.add(ipStr(d.gateway));
                if (d.serverAddress != 0) c.add(ipStr(d.serverAddress));
                if (d.ipAddress != 0) { String me = ipStr(d.ipAddress); c.add(me.substring(0, me.lastIndexOf('.')) + ".1"); }
            }
        } catch (Exception ignored) {}
        for (String x : new String[]{"192.168.43.1", "172.20.10.1", "192.168.137.1", "192.168.49.1", "192.168.1.1"}) c.add(x);
        List<String> out = new ArrayList<>();
        for (String x : c) if (!out.contains(x) && LanScan.isPrivateIpv4(x)) out.add(x);
        return out;
    }

    @PluginMethod
    public void discover(final PluginCall call) {
        final int port = call.getInt("port", 8080);
        final Network wn = wifiNet();
        new Thread(new Runnable() { public void run() {
            try {
                List<LanScan.Found> found = LanScan.discover(candidates(), port, 650, new LanScan.ConnFactory() {
                    public HttpURLConnection open(URL u) throws java.io.IOException { return (HttpURLConnection) (wn != null ? wn.openConnection(u) : u.openConnection()); }
                });
                JSArray arr = new JSArray();
                for (LanScan.Found f : found) {
                    try { JSObject o = new JSObject(f.raw); o.put("ip", f.ip); o.put("port", f.port); arr.put(o); } catch (Exception ignored) {}
                }
                JSObject r = new JSObject(); r.put("hosts", arr); r.put("wifi", wn != null);
                call.resolve(r);
            } catch (Exception e) { call.reject("تعذّر البحث: " + e.getMessage()); }
        } }, "lan-discover").start();
    }

    /** يفتح صفحة الهوست جوّه نفس الـWebView (من غير ما Capacitor يحوّلها للمتصفح الخارجي) بعد ما نربط العملية بشبكة الواي فاي */
    @PluginMethod
    public void go(final PluginCall call) {
        final String ip = call.getString("ip", ""), path = call.getString("path", "/games");
        final int port = call.getInt("port", 8080);
        if (!LanScan.isPrivateIpv4(ip) || port < 1024 || port > 65535 || !path.startsWith("/") || path.startsWith("//") || path.length() > 120) { call.reject("عنوان مش مسموح"); return; }
        try {
            Network wn = wifiNet();
            ConnectivityManager cm = (ConnectivityManager) getContext().getSystemService(android.content.Context.CONNECTIVITY_SERVICE);
            if (wn != null && cm != null) cm.bindProcessToNetwork(wn);
        } catch (Exception ignored) {}
        final String url = "http://" + ip + ":" + port + path;
        getActivity().runOnUiThread(new Runnable() { public void run() {
            try { getBridge().getWebView().loadUrl(url); call.resolve(); } catch (Exception e) { call.reject(e.getMessage()); }
        } });
    }

    /** يفك ربط العملية بالواي فاي (بيتنادى لما نرجع للتطبيق العادي) */
    @PluginMethod
    public void release(PluginCall call) {
        try {
            ConnectivityManager cm = (ConnectivityManager) getContext().getSystemService(android.content.Context.CONNECTIVITY_SERVICE);
            if (cm != null) cm.bindProcessToNetwork(null);
        } catch (Exception ignored) {}
        call.resolve();
    }

    @PluginMethod
    public void stop(PluginCall call) {
        if (hub != null) { hub.stop(); hub = null; }
        keepAwake(false);
        call.resolve(info(false));
    }
}
