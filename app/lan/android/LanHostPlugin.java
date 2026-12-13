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

    @PluginMethod
    public void stop(PluginCall call) {
        if (hub != null) { hub.stop(); hub = null; }
        keepAwake(false);
        call.resolve(info(false));
    }
}
