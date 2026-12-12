package com.gzarena.app;

import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;

/**
 * تحديث التطبيق من جوّاه: تنزيل APK من GitHub Releases مع نسبة تقدّم، التحقق منه، ثم فتح مثبّت أندرويد.
 * (أندرويد بيطلب موافقة المستخدم على التثبيت — مفيش تثبيت صامت من غير Play أو صلاحيات نظام.)
 * الأحداث: "progress" {loaded,total}.  الدوال: canInstall / openSettings / download / install / cancel
 */
@CapacitorPlugin(name = "AppUpdate")
public class AppUpdatePlugin extends Plugin {
    private volatile boolean cancelled;
    private volatile Thread worker;

    private File apk() { return new File(getContext().getCacheDir(), "gz-update.apk"); }

    @PluginMethod
    public void canInstall(PluginCall call) {
        boolean ok = Build.VERSION.SDK_INT < 26 || getContext().getPackageManager().canRequestPackageInstalls();
        JSObject o = new JSObject(); o.put("ok", ok); call.resolve(o);
    }

    @PluginMethod
    public void openSettings(PluginCall call) {
        try {
            Intent i = new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + getContext().getPackageName()));
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(i);
            call.resolve();
        } catch (Exception e) { call.reject("تعذّر فتح الإعدادات"); }
    }

    @PluginMethod
    public void cancel(PluginCall call) { cancelled = true; call.resolve(); }

    @PluginMethod
    public void download(final PluginCall call) {
        final String url = call.getString("url", "");
        if (!url.startsWith("https://github.com/") && !url.startsWith("https://objects.githubusercontent.com/")) { call.reject("رابط التحديث غير مسموح"); return; }
        if (worker != null && worker.isAlive()) { call.reject("التحميل شغّال بالفعل"); return; }
        cancelled = false;
        worker = new Thread(new Runnable() { public void run() {
            HttpURLConnection c = null; InputStream in = null; FileOutputStream out = null;
            File part = new File(getContext().getCacheDir(), "gz-update.part");
            try {
                c = (HttpURLConnection) new URL(url).openConnection();
                c.setInstanceFollowRedirects(true); c.setConnectTimeout(15000); c.setReadTimeout(20000);
                c.setRequestProperty("Accept", "application/octet-stream");
                int code = c.getResponseCode();
                if (code != 200) throw new Exception("HTTP " + code);
                long total = c.getContentLengthLong(), loaded = 0, lastT = 0;
                in = c.getInputStream(); out = new FileOutputStream(part);
                byte[] buf = new byte[32768]; int n;
                while ((n = in.read(buf)) > 0) {
                    if (cancelled) throw new Exception("اتلغى");
                    out.write(buf, 0, n); loaded += n;
                    long now = System.currentTimeMillis();
                    if (now - lastT > 120) { lastT = now; JSObject p = new JSObject(); p.put("loaded", loaded); p.put("total", total); notifyListeners("progress", p); }
                }
                out.flush(); out.close(); out = null;
                if (total > 0 && loaded != total) throw new Exception("التحميل ناقص");
                PackageManager pm = getContext().getPackageManager();
                PackageInfo pi = pm.getPackageArchiveInfo(part.getAbsolutePath(), 0);
                if (pi == null) throw new Exception("الملف اللي اتنزّل مش APK سليم");
                if (!getContext().getPackageName().equals(pi.packageName)) throw new Exception("الملف مش تحديث لنفس التطبيق");
                File dst = apk(); if (dst.exists()) dst.delete();
                if (!part.renameTo(dst)) throw new Exception("تعذّر حفظ الملف");
                JSObject r = new JSObject(); r.put("size", dst.length());
                r.put("versionCode", Build.VERSION.SDK_INT >= 28 ? pi.getLongVersionCode() : pi.versionCode);
                call.resolve(r);
            } catch (Exception e) {
                part.delete();
                call.reject(e.getMessage() == null ? "فشل التحميل" : e.getMessage());
            } finally {
                try { if (in != null) in.close(); } catch (Exception ignored) {}
                try { if (out != null) out.close(); } catch (Exception ignored) {}
                if (c != null) c.disconnect();
            }
        } }, "gz-update");
        worker.start();
    }

    @PluginMethod
    public void install(PluginCall call) {
        try {
            File f = apk();
            if (!f.exists()) { call.reject("ملف التحديث مش موجود — نزّله الأول"); return; }
            if (Build.VERSION.SDK_INT >= 26 && !getContext().getPackageManager().canRequestPackageInstalls()) { call.reject("need-permission"); return; }
            Uri u = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", f);
            Intent i = new Intent(Intent.ACTION_VIEW);
            i.setDataAndType(u, "application/vnd.android.package-archive");
            i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(i);
            call.resolve();
        } catch (Exception e) { call.reject("تعذّر فتح المثبّت: " + e.getMessage()); }
    }
}
