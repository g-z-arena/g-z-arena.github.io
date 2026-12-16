package com.gzarena.app;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;

/** اكتشاف هوست شبكة محلية (LanHub) على الشبكة اللي الجهاز متصل بيها: بنجرّب GET /__lan على كل عنوان مرشّح بالتوازي.
 *  مفيش أندرويد هنا (علشان نقدر نختبرها على JVM عادي) — الـplugin بيعدّي ConnFactory بتفتح الاتصال على شبكة الواي فاي بالذات. */
public class LanScan {
    public interface ConnFactory { HttpURLConnection open(URL u) throws java.io.IOException; }
    public static class Found {
        public final String ip; public final int port; public final String raw;
        Found(String ip, int port, String raw) { this.ip = ip; this.port = port; this.raw = raw; }
    }

    /** بيرجّع الهوستات اللي ردّت. timeoutMs لكل محاولة (قصير عشان الفحص يخلص في أقل من ثانية) */
    public static List<Found> discover(List<String> ips, final int port, final int timeoutMs, final ConnFactory cf) {
        List<Found> out = new ArrayList<>();
        if (ips == null || ips.isEmpty()) return out;
        ExecutorService ex = Executors.newFixedThreadPool(Math.min(8, ips.size()));
        List<Future<Found>> fs = new ArrayList<>();
        for (final String ip : ips) fs.add(ex.submit(new java.util.concurrent.Callable<Found>() { public Found call() { return probe(ip, port, timeoutMs, cf); } }));
        for (Future<Found> f : fs) {
            try { Found x = f.get(timeoutMs * 3L + 400, TimeUnit.MILLISECONDS); if (x != null) out.add(x); } catch (Exception ignored) {}
        }
        ex.shutdownNow();
        return out;
    }

    public static Found probe(String ip, int port, int timeoutMs, ConnFactory cf) {
        HttpURLConnection c = null;
        try {
            URL u = new URL("http://" + ip + ":" + port + "/__lan");
            c = cf != null ? cf.open(u) : (HttpURLConnection) u.openConnection();
            c.setConnectTimeout(timeoutMs); c.setReadTimeout(timeoutMs * 2); c.setUseCaches(false);
            c.setRequestProperty("Cache-Control", "no-cache");
            if (c.getResponseCode() != 200) return null;
            InputStream in = c.getInputStream();
            ByteArrayOutputStream bo = new ByteArrayOutputStream();
            byte[] b = new byte[2048]; int n, tot = 0;
            while ((n = in.read(b)) > 0) { tot += n; if (tot > 20000) return null; bo.write(b, 0, n); }
            String raw = bo.toString("UTF-8").trim();
            if (!raw.startsWith("{") || !raw.contains("\"lan\":1")) return null;
            return new Found(ip, port, raw);
        } catch (Exception e) { return null; }
        finally { if (c != null) try { c.disconnect(); } catch (Exception ignored) {} }
    }

    /** عنوان خاص (RFC1918) صالح للتنقّل ليه من الـWebView */
    public static boolean isPrivateIpv4(String h) {
        if (h == null || !h.matches("\\d{1,3}(\\.\\d{1,3}){3}")) return false;
        String[] p = h.split("\\.");
        int a, b;
        try { a = Integer.parseInt(p[0]); b = Integer.parseInt(p[1]); for (String x : p) if (Integer.parseInt(x) > 255) return false; } catch (Exception e) { return false; }
        return a == 10 || (a == 192 && b == 168) || (a == 172 && b >= 16 && b <= 31);
    }
}
