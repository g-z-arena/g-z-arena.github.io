package com.gzarena.app;

import java.io.*;
import java.net.*;
import java.security.MessageDigest;
import java.util.*;
import java.util.concurrent.*;

/**
 * سيرفر محلي صغير لوضع "اللعب على الشبكة المحلية" (هوتسبوت بدون إنترنت) — من غير أي مكتبات خارجية.
 *  - HTTP: بيقدّم ملفات الموقع المضمّنة في التطبيق (www) عشان أي جهاز على نفس الشبكة يفتح اللعبة من متصفحه.
 *  - WebSocket (/ws): موزّع رسائل بس (relay). مفيش منطق ألعاب هنا — الهوست (صفحة JS) هو المرجع.
 *
 * بروتوكول الرسائل (نص):  "<to>|<payload>"  حيث to = "*" (كل الباقيين) أو "H" (الهوست) أو cid لاعب.
 * اللي بيوصل للمستقبِل:   "<from>|<payload>".  إشعارات النظام بتيجي من "!" : {"j":cid} دخول، {"l":cid} خروج.
 * الـpayload معتم تمامًا (JSON من الصفحة) — السيرفر ما بيحلّلوش.
 */
public class LanHub {
    public interface Assets { InputStream open(String path) throws IOException; }

    private final int port;
    private final Assets assets;
    private ServerSocket server;
    private volatile boolean running;
    private final ConcurrentHashMap<String, Client> clients = new ConcurrentHashMap<>();
    private volatile String hostId = null;
    private volatile String ipsJson = "[]";
    /* ملخّص الغرف المفتوحة (JSON array) بينشره الهوست لنفسه من صفحته — بيظهر للاعبين على الشبكة في "الغرف الحصرية" */
    private volatile String roomsJson = "[]";
    private final ExecutorService pool = Executors.newCachedThreadPool();
    private Runnable onStop;

    public LanHub(int port, Assets assets) { this.port = port; this.assets = assets; }

    public void setIps(List<String> ips) {
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < ips.size(); i++) { if (i > 0) sb.append(','); sb.append('"').append(ips.get(i).replace("\"", "")).append('"'); }
        ipsJson = sb.append(']').toString();
    }
    public void setOnStop(Runnable r) { onStop = r; }
    public int getPort() { return port; }
    public boolean isRunning() { return running; }
    public int clientCount() { return clients.size(); }

    public synchronized void start() throws IOException {
        if (running) return;
        server = new ServerSocket();
        server.setReuseAddress(true);
        server.bind(new InetSocketAddress(port));
        running = true;
        Thread t = new Thread(new Runnable() { public void run() { acceptLoop(); } }, "lan-accept");
        t.setDaemon(true);
        t.start();
    }

    public synchronized void stop() {
        running = false;
        try { if (server != null) server.close(); } catch (IOException ignored) {}
        for (Client c : clients.values()) c.close();
        clients.clear();
        hostId = null;
        roomsJson = "[]";
        pool.shutdownNow();
    }

    private void acceptLoop() {
        while (running) {
            try {
                final Socket s = server.accept();
                s.setTcpNoDelay(true);
                pool.execute(new Runnable() { public void run() { handle(s); } });
            } catch (IOException e) { if (!running) break; }
            catch (RejectedExecutionException e) { break; }
        }
    }

    /* ---------------- HTTP ---------------- */
    private void handle(Socket s) {
        try {
            s.setSoTimeout(15000);
            InputStream in = new BufferedInputStream(s.getInputStream());
            OutputStream out = new BufferedOutputStream(s.getOutputStream());
            String reqLine = readLine(in);
            if (reqLine == null || reqLine.isEmpty()) { s.close(); return; }
            Map<String, String> h = new HashMap<>();
            String line;
            while ((line = readLine(in)) != null && !line.isEmpty()) {
                int i = line.indexOf(':');
                if (i > 0) h.put(line.substring(0, i).trim().toLowerCase(Locale.ROOT), line.substring(i + 1).trim());
            }
            String[] parts = reqLine.split(" ");
            if (parts.length < 2) { s.close(); return; }
            String method = parts[0], target = parts[1];
            String path = target, query = "";
            int q = target.indexOf('?');
            if (q >= 0) { path = target.substring(0, q); query = target.substring(q + 1); }
            try { path = URLDecoder.decode(path.replace("+", "%2B"), "UTF-8"); } catch (Exception ignored) {}

            if ("websocket".equalsIgnoreCase(h.get("upgrade")) && path.equals("/ws")) { s.setSoTimeout(0); websocket(s, in, out, h, query); return; }
            if (path.equals("/__lan")) {
                String body = "{\"lan\":1,\"ips\":" + ipsJson + ",\"port\":" + port + ",\"n\":" + clients.size() + ",\"rooms\":" + roomsJson + "}";
                respond(out, 200, "application/json; charset=utf-8", body.getBytes("UTF-8"), "GET".equals(method)); s.close(); return;
            }
            if (path.equals("/__pub") && "POST".equals(method)) {
                /* من نفس الجهاز بس (صفحة الهوست)، وحجم صغير. بنقبل JSON array فقط */
                boolean local = s.getInetAddress().isLoopbackAddress();
                int len = 0; try { len = Integer.parseInt(h.get("content-length")); } catch (Exception ignored) {}
                if (!local || len <= 0 || len > 16384) { respond(out, local ? 400 : 403, "text/plain", "no".getBytes("UTF-8"), true); s.close(); return; }
                byte[] b = new byte[len]; readFully(in, b, len);
                String js = new String(b, "UTF-8").trim();
                if (js.startsWith("[") && js.endsWith("]")) roomsJson = js;
                respond(out, 200, "text/plain", "ok".getBytes("UTF-8"), true); s.close(); return;
            }
            if (path.equals("/__stop")) {
                boolean local = s.getInetAddress().isLoopbackAddress();
                respond(out, local ? 200 : 403, "text/plain", (local ? "ok" : "no").getBytes("UTF-8"), true); s.close();
                if (local && onStop != null) onStop.run();
                return;
            }
            if (!"GET".equals(method) && !"HEAD".equals(method)) { respond(out, 405, "text/plain", "405".getBytes("UTF-8"), true); s.close(); return; }
            serveStatic(out, path, "GET".equals(method));
            s.close();
        } catch (Exception e) {
            try { s.close(); } catch (IOException ignored) {}
        }
    }

    private void serveStatic(OutputStream out, String path, boolean body) throws IOException {
        if (path.contains("..")) { respond(out, 400, "text/plain", "bad".getBytes("UTF-8"), true); return; }
        String p = path.equals("/") ? "/index.html" : path;
        /* في وضع الشبكة المحلية مكتبات Firebase/Supabase بتتبدّل بنسخ محلية (بدون إنترنت) */
        if (p.equals("/vendor/firebase.js")) p = "/vendor/firebase-lan.js";
        else if (p.equals("/vendor/supabase.js")) p = "/vendor/supabase-lan.js";
        byte[] data = readAsset(p);
        if (data == null && p.lastIndexOf('.') < p.lastIndexOf('/')) { p = "/index.html"; data = readAsset(p); } /* SPA fallback */
        if (data == null) { respond(out, 404, "text/plain; charset=utf-8", "404".getBytes("UTF-8"), body); return; }
        respond(out, 200, mime(p), data, body);
    }

    private byte[] readAsset(String p) {
        InputStream is = null;
        try {
            is = assets.open(p);
            if (is == null) return null;
            ByteArrayOutputStream bo = new ByteArrayOutputStream();
            byte[] buf = new byte[16384]; int n;
            while ((n = is.read(buf)) > 0) bo.write(buf, 0, n);
            return bo.toByteArray();
        } catch (IOException e) { return null; }
        finally { if (is != null) try { is.close(); } catch (IOException ignored) {} }
    }

    private void respond(OutputStream out, int code, String type, byte[] body, boolean withBody) throws IOException {
        String st = code == 200 ? "OK" : code == 404 ? "Not Found" : code == 403 ? "Forbidden" : code == 405 ? "Method Not Allowed" : "Bad Request";
        String head = "HTTP/1.1 " + code + " " + st + "\r\nContent-Type: " + type + "\r\nContent-Length: " + body.length
                + "\r\nDate: " + httpDate() + "\r\nCache-Control: no-cache\r\nAccess-Control-Allow-Origin: *\r\nConnection: close\r\n\r\n";
        out.write(head.getBytes("UTF-8"));
        if (withBody) out.write(body);
        out.flush();
    }

    /* الصفحة بتزامن ساعتها مع الهوست من هيدر Date */
    private static String httpDate() {
        java.text.SimpleDateFormat f = new java.text.SimpleDateFormat("EEE, dd MMM yyyy HH:mm:ss 'GMT'", Locale.US);
        f.setTimeZone(TimeZone.getTimeZone("GMT"));
        return f.format(new Date());
    }

    private static String mime(String p) {
        String e = p.substring(p.lastIndexOf('.') + 1).toLowerCase(Locale.ROOT);
        switch (e) {
            case "html": return "text/html; charset=utf-8";
            case "js": case "mjs": return "text/javascript; charset=utf-8";
            case "css": return "text/css; charset=utf-8";
            case "json": case "webmanifest": return "application/json; charset=utf-8";
            case "png": return "image/png";
            case "jpg": case "jpeg": return "image/jpeg";
            case "webp": return "image/webp";
            case "svg": return "image/svg+xml";
            case "ico": return "image/x-icon";
            case "woff2": return "font/woff2";
            case "woff": return "font/woff";
            case "mp3": return "audio/mpeg";
            case "ogg": return "audio/ogg";
            case "wav": return "audio/wav";
            case "txt": return "text/plain; charset=utf-8";
            default: return "application/octet-stream";
        }
    }

    private static String readLine(InputStream in) throws IOException {
        StringBuilder sb = new StringBuilder();
        int c;
        while ((c = in.read()) != -1) {
            if (c == '\n') break;
            if (c != '\r') sb.append((char) c);
            if (sb.length() > 8192) throw new IOException("line too long");
        }
        if (c == -1 && sb.length() == 0) return null;
        return sb.toString();
    }

    /* ---------------- WebSocket ---------------- */
    private static final String GUID = "258EAFA5-E914-47DA-95CA-C5AB0DC85B11";

    private void websocket(Socket s, InputStream in, OutputStream out, Map<String, String> h, String query) throws Exception {
        String key = h.get("sec-websocket-key");
        if (key == null) { s.close(); return; }
        String accept = b64(MessageDigest.getInstance("SHA-1").digest((key + GUID).getBytes("UTF-8")));
        out.write(("HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: " + accept + "\r\n\r\n").getBytes("UTF-8"));
        out.flush();
        String cid = null; boolean isHost = false;
        for (String kv : query.split("&")) {
            int i = kv.indexOf('=');
            if (i < 0) continue;
            String k = kv.substring(0, i), v = URLDecoder.decode(kv.substring(i + 1), "UTF-8");
            if (k.equals("cid")) cid = v.replaceAll("[^A-Za-z0-9_-]", "");
            if (k.equals("h")) isHost = v.equals("1");
        }
        if (cid == null || cid.isEmpty() || cid.equals("H") || cid.equals("*")) cid = "c" + Long.toString(System.nanoTime() % 100000000L, 36);
        try { s.setKeepAlive(true); s.setSoTimeout(90000); } catch (Exception ignored) {}
        Client me = new Client(cid, s, out, pool);
        Client old = clients.put(cid, me);
        if (old != null) old.close();
        if (isHost) { hostId = cid; broadcast(me, "!|{\"hup\":1}"); }
        Client host = hostId == null ? null : clients.get(hostId);
        if (host != null && host != me) host.send("!|{\"j\":\"" + cid + "\"}");
        if (isHost) me.send("!|{\"host\":1,\"peers\":" + peersJson(cid) + "}");
        try {
            ByteArrayOutputStream frag = null;
            while (true) {
                int b0 = in.read(); if (b0 < 0) break;
                int b1 = in.read(); if (b1 < 0) break;
                boolean fin = (b0 & 0x80) != 0; int op = b0 & 0x0f;
                boolean masked = (b1 & 0x80) != 0; long len = b1 & 0x7f;
                if (len == 126) len = (in.read() << 8) | in.read();
                else if (len == 127) { len = 0; for (int i = 0; i < 8; i++) len = (len << 8) | in.read(); }
                if (len > 8 * 1024 * 1024) break;
                byte[] mask = new byte[4];
                if (masked) readFully(in, mask, 4);
                byte[] pl = new byte[(int) len];
                readFully(in, pl, pl.length);
                if (masked) for (int i = 0; i < pl.length; i++) pl[i] ^= mask[i & 3];
                if (op == 0x8) break;
                if (op == 0x9) { me.sendFrame(0xA, pl); continue; }
                if (op == 0xA) continue;
                if (op == 0x1 || op == 0x0) {
                    if (op == 0x1) frag = new ByteArrayOutputStream();
                    if (frag == null) continue;
                    frag.write(pl);
                    if (fin) { route(me, new String(frag.toByteArray(), "UTF-8")); frag = null; }
                }
            }
        } catch (IOException ignored) {
        } finally {
            if (clients.remove(cid, me)) {
                String l = "!|{\"l\":\"" + cid + "\"}";
                if (cid.equals(hostId)) { hostId = null; broadcast(null, l); }
                else { Client hh = hostId == null ? null : clients.get(hostId); if (hh != null) hh.send(l); }
            }
            me.close();
        }
    }

    private String peersJson(String except) {
        StringBuilder sb = new StringBuilder("[");
        boolean first = true;
        for (String id : clients.keySet()) { if (id.equals(except)) continue; if (!first) sb.append(','); first = false; sb.append('"').append(id).append('"'); }
        return sb.append(']').toString();
    }

    private void route(Client from, String msg) {
        if (msg.startsWith("|")) { from.send("!|{\"pg\":1}"); return; } /* نبض الاتصال */
        int i = msg.indexOf('|');
        if (i <= 0) return;
        String to = msg.substring(0, i), payload = msg.substring(i + 1), out = from.id + "|" + payload;
        if (to.equals("*")) broadcast(from, out);
        else if (to.equals("H")) {
            Client hh = hostId == null ? null : clients.get(hostId);
            if (hh == null) from.send("!|{\"nohost\":1}"); else if (hh != from) hh.send(out);
        } else { Client t = clients.get(to); if (t != null) t.send(out); }
    }

    private void broadcast(Client except, String msg) {
        for (Client c : clients.values()) if (c != except) c.send(msg);
    }

    private static void readFully(InputStream in, byte[] b, int n) throws IOException {
        int o = 0;
        while (o < n) { int r = in.read(b, o, n - o); if (r < 0) throw new EOFException(); o += r; }
    }

    private static final char[] B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/".toCharArray();
    static String b64(byte[] d) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < d.length; i += 3) {
            int b = (d[i] & 0xff) << 16 | (i + 1 < d.length ? (d[i + 1] & 0xff) << 8 : 0) | (i + 2 < d.length ? (d[i + 2] & 0xff) : 0);
            sb.append(B64[(b >> 18) & 63]).append(B64[(b >> 12) & 63]);
            sb.append(i + 1 < d.length ? B64[(b >> 6) & 63] : '=').append(i + 2 < d.length ? B64[b & 63] : '=');
        }
        return sb.toString();
    }

    private static class Client {
        final String id; final Socket socket; final OutputStream out; volatile boolean dead;
        /* قايمة إرسال لكل لاعب + thread كتابة مستقل: جهاز نايم أو بطيء ما يوقّفش الباقيين */
        private final LinkedBlockingQueue<byte[]> q = new LinkedBlockingQueue<>(3000);
        Client(String id, Socket s, OutputStream o, ExecutorService pool) {
            this.id = id; socket = s; out = o;
            pool.execute(new Runnable() { public void run() {
                try { while (!dead) { byte[] f = q.poll(1, TimeUnit.SECONDS); if (f == null) continue; out.write(f); if (q.isEmpty()) out.flush(); } }
                catch (Exception e) { close(); }
            } });
        }
        void send(String text) { try { sendFrame(0x1, text.getBytes("UTF-8")); } catch (IOException e) { close(); } }
        void sendFrame(int op, byte[] p) throws IOException {
            if (dead) return;
            ByteArrayOutputStream f = new ByteArrayOutputStream(p.length + 10);
            f.write(0x80 | op);
            if (p.length < 126) f.write(p.length);
            else if (p.length < 65536) { f.write(126); f.write(p.length >> 8); f.write(p.length & 0xff); }
            else { f.write(127); for (int i = 7; i >= 0; i--) f.write((int) (((long) p.length >> (8 * i)) & 0xff)); }
            f.write(p);
            if (!q.offer(f.toByteArray())) close(); /* القايمة اتملت = الجهاز مش بيستقبل */
        }
        void close() { dead = true; try { socket.close(); } catch (IOException ignored) {} }
    }
}
