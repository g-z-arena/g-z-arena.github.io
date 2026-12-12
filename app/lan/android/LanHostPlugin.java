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
        call.resolve(info(false));
    }
}
