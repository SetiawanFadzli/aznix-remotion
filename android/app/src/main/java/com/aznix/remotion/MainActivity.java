package com.aznix.remotion;

import android.annotation.SuppressLint;
import android.app.DownloadManager;
import android.content.Context;
import android.content.SharedPreferences;
import android.media.MediaScannerConnection;
import android.net.Uri;
import android.os.Bundle;
import android.os.Environment;
import android.provider.Settings;
import android.util.Base64;
import android.webkit.CookieManager;
import android.webkit.JavascriptInterface;
import android.webkit.URLUtil;
import android.webkit.WebView;
import android.widget.Toast;

import com.getcapacitor.BridgeActivity;

import java.io.File;
import java.io.FileOutputStream;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        WebView webView = getBridge().getWebView();
        if (webView != null) {
            webView.addJavascriptInterface(new AndroidDownloadBridge(this), "AndroidBridge");

            webView.setDownloadListener((url, userAgent, contentDisposition, mimetype, contentLength) -> {
                try {
                    DownloadManager.Request request = new DownloadManager.Request(Uri.parse(url));
                    request.setMimeType(mimetype != null ? mimetype : "video/mp4");
                    String cookies = CookieManager.getInstance().getCookie(url);
                    if (cookies != null) {
                        request.addRequestHeader("cookie", cookies);
                    }
                    request.addRequestHeader("User-Agent", userAgent);
                    request.setDescription("Mengunduh video dari AznixRemotion...");

                    String fileName = URLUtil.guessFileName(url, contentDisposition, mimetype);
                    if (!fileName.endsWith(".mp4")) {
                        Uri parsed = Uri.parse(url);
                        String queryFile = parsed.getQueryParameter("file");
                        if (queryFile != null && !queryFile.isEmpty()) {
                            fileName = queryFile;
                        }
                    }

                    request.setTitle(fileName);
                    request.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
                    request.setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, fileName);

                    DownloadManager dm = (DownloadManager) getSystemService(Context.DOWNLOAD_SERVICE);
                    if (dm != null) {
                        dm.enqueue(request);
                        Toast.makeText(getApplicationContext(), "Mengunduh " + fileName + " ke folder Downloads...", Toast.LENGTH_LONG).show();
                    }
                } catch (Exception e) {
                    Toast.makeText(getApplicationContext(), "Gagal mengunduh file: " + e.getMessage(), Toast.LENGTH_LONG).show();
                }
            });
        }
    }

    public static class AndroidDownloadBridge {
        private static final String PREFS_NAME = "aznix_limits";
        private static final String KEY_RENDER_COUNT = "render_count";
        private final Context context;

        AndroidDownloadBridge(Context context) {
            this.context = context;
        }

        @SuppressLint("HardwareIds")
        @JavascriptInterface
        public String getDeviceId() {
            String androidId = Settings.Secure.getString(
                context.getContentResolver(),
                Settings.Secure.ANDROID_ID
            );
            return androidId != null ? androidId : "unknown_device";
        }

        @JavascriptInterface
        public int getLocalRenderCount() {
            SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
            return prefs.getInt(KEY_RENDER_COUNT, 0);
        }

        @JavascriptInterface
        public int incrementLocalRenderCount() {
            SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
            int next = prefs.getInt(KEY_RENDER_COUNT, 0) + 1;
            prefs.edit().putInt(KEY_RENDER_COUNT, next).apply();
            return next;
        }

        @JavascriptInterface
        public void saveBase64Mp4(String base64Data, String fileName) {
            try {
                String cleanBase64 = base64Data;
                int commaIdx = base64Data.indexOf(",");
                if (commaIdx >= 0) {
                    cleanBase64 = base64Data.substring(commaIdx + 1);
                }

                byte[] bytes = Base64.decode(cleanBase64, Base64.DEFAULT);
                File downloadsDir = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS);
                if (!downloadsDir.exists()) {
                    downloadsDir.mkdirs();
                }

                String safeName = (fileName != null && !fileName.isEmpty()) ? fileName : ("video-" + System.currentTimeMillis() + ".mp4");
                File outFile = new File(downloadsDir, safeName);
                try (FileOutputStream fos = new FileOutputStream(outFile)) {
                    fos.write(bytes);
                    fos.flush();
                }

                MediaScannerConnection.scanFile(
                    context,
                    new String[]{outFile.getAbsolutePath()},
                    new String[]{"video/mp4"},
                    null
                );

                new android.os.Handler(context.getMainLooper()).post(() ->
                    Toast.makeText(context, "Video tersimpan di Downloads: " + safeName, Toast.LENGTH_LONG).show()
                );
            } catch (Exception e) {
                new android.os.Handler(context.getMainLooper()).post(() ->
                    Toast.makeText(context, "Gagal menyimpan video: " + e.getMessage(), Toast.LENGTH_LONG).show()
                );
            }
        }
    }
}
