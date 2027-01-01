package io.github.yucheng0208.ktv;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.res.AssetManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.SystemClock;
import android.util.Base64;
import android.util.Log;
import android.view.MotionEvent;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ServiceWorkerClient;
import android.webkit.ServiceWorkerController;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import androidx.webkit.WebViewCompat;
import androidx.webkit.WebViewFeature;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * YouTube's own page with the song, laid over its place in the interface. A script of this
 * app runs there first (src/web/page.js): it covers the page, and takes sound and picture.
 */
final class Stage {
  private static final String SITE = "https://www.youtube.com";
  private final WebView view, interface_;
  private final AssetManager assets;
  private String script;
  private final int number;
  private boolean early;
  private boolean pressing;

  @SuppressLint({"SetJavaScriptEnabled", "ClickableViewAccessibility", "JavascriptInterface"})
  Stage(Activity activity, FrameLayout parent, WebView ui, int n) {
    interface_ = ui;
    number = n;
    assets = activity.getAssets();
    view = new WebView(activity);
    view.setBackgroundColor(Color.BLACK);
    view.setFocusable(false);
    view.setVerticalScrollBarEnabled(false);
    view.setHorizontalScrollBarEnabled(false);
    WebSettings settings = view.getSettings();
    settings.setJavaScriptEnabled(true);
    settings.setDomStorageEnabled(true);
    settings.setMediaPlaybackRequiresUserGesture(false);
    settings.setAllowFileAccess(false);
    settings.setAllowContentAccess(false);
    settings.setTextZoom(100);
    // The desktop page, as with "Desktop site" in a browser: its player is the one the script knows.
    String version = settings.getUserAgentString().replaceFirst("(?s).*Chrome/(\\d+).*", "$1");
    settings.setUserAgentString("Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/" + version + ".0.0.0 Safari/537.36");
    settings.setUseWideViewPort(false);
    settings.setSupportZoom(false);
    view.addJavascriptInterface(new Object() {
      @JavascriptInterface public void send(String message) { toInterface(message); }
    }, "ktvPage");
    try (InputStream in = assets.open("page.js")) { script = new String(read(in), StandardCharsets.UTF_8); } catch (IOException e) { throw new IllegalStateException(e); }
    early = WebViewFeature.isFeatureSupported(WebViewFeature.DOCUMENT_START_SCRIPT);
    if (early) WebViewCompat.addDocumentStartJavaScript(view, script, Collections.singleton(SITE));
    view.setWebViewClient(new Pages());
    // YouTube's service worker may ask in place of the page.
    ServiceWorkerController.getInstance().setServiceWorkerClient(new ServiceWorkerClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebResourceRequest request) { return own(assets, request); }
    });
    view.setWebChromeClient(new WebChromeClient() {
      @Override public void onPermissionRequest(PermissionRequest request) { request.deny(); }
      @Override public boolean onConsoleMessage(android.webkit.ConsoleMessage m) {
        if (m.message().startsWith("KTV")) Log.w("KTV-stage", m.message());
        return true;
      }
    });
    // The picture is for watching: only the script's own press on "Skip" gets through, and
    // whatever a consent page asks.
    view.setOnTouchListener((v, event) -> {
      if (pressing) return false;
      interface_.evaluateJavascript("stageBridge.moved()", null);
      String url = view.getUrl();
      return url == null || !url.startsWith("https://consent.youtube.com/");
    });
    parent.addView(view, new FrameLayout.LayoutParams(1, 1));
    show(false);
  }

  /** Behind the interface rather than invisible, so that the song goes on. */
  private void show(boolean on) { view.setTranslationZ(on ? 1 : -1); }

  /** From bridge.js, on the main thread. */
  void receive(String message) {
    try {
      JSONObject m = new JSONObject(message);
      if (m.has("load")) {
        String url = m.getString("load");
        view.loadUrl(url.startsWith(SITE + "/watch?v=") ? url : "about:blank");
        if (url.isEmpty()) show(false);
      } else if (m.has("place")) {
        JSONObject p = m.getJSONObject("place");
        show(p.getBoolean("shown"));
        if (!p.has("x")) return;
        // Measured on the page itself: what it says of the screen's density can be wrong.
        double k = interface_.getWidth() / p.getDouble("across");
        FrameLayout.LayoutParams at = new FrameLayout.LayoutParams((int) Math.round(p.getDouble("width") * k), (int) Math.round(p.getDouble("height") * k));
        at.leftMargin = (int) Math.round(p.getDouble("x") * k);
        at.topMargin = (int) Math.round(p.getDouble("y") * k);
        view.setLayoutParams(at);
      } else if (m.has("tell")) {
        JSONArray tell = m.getJSONArray("tell");
        view.evaluateJavascript("window.ktvHear && ktvHear(" + JSONObject.quote(tell.getString(0)) + ", " + tell.getJSONArray(1) + ")", null);
      } else if (m.has("run")) {
        int id = m.getInt("run");
        view.evaluateJavascript(m.getString("code"), (value) -> toInterface("{\"ran\":" + id + ",\"value\":" + (value == null ? "null" : value) + "}"));
      } else if (m.has("press")) press((float) m.getJSONObject("press").getDouble("x"), (float) m.getJSONObject("press").getDouble("y"));
    } catch (JSONException e) { Log.e("KTV", "Bad message", e); }
  }

  private void toInterface(String json) {
    String checked;
    try { checked = new JSONObject(json).toString(); } catch (JSONException e) { return; }
    interface_.post(() -> interface_.evaluateJavascript("stageBridge.fromView(JSON.parse(" + JSONObject.quote(checked) + ")" + "," + number + ")", null));
  }

  private void press(float x, float y) {
    float scale = view.getResources().getDisplayMetrics().density;
    long now = SystemClock.uptimeMillis();
    pressing = true;
    for (int action : new int[] {MotionEvent.ACTION_DOWN, MotionEvent.ACTION_UP}) {
      MotionEvent event = MotionEvent.obtain(now, now + (action == MotionEvent.ACTION_UP ? 40 : 0), action, x * scale, y * scale, 0);
      view.dispatchTouchEvent(event);
      event.recycle();
    }
    pressing = false;
  }

  void destroy() { view.destroy(); }

  private static byte[] read(InputStream in) throws IOException {
    ByteArrayOutputStream out = new ByteArrayOutputStream();
    byte[] buffer = new byte[1 << 16];
    for (int n; (n = in.read(buffer)) > 0; ) out.write(buffer, 0, n);
    return out.toByteArray();
  }

  /** The sound processor, and the user's own pictures between songs from this app's server. */
  private static WebResourceResponse own(AssetManager assets, WebResourceRequest request) {
    Uri uri = request.getUrl();
    String path = uri.getPath();
    if (!"www.youtube.com".equals(uri.getHost()) || path == null) return null;
    try {
      if (path.equals("/ktv-processor.js")) return new WebResourceResponse("text/javascript", "utf-8", assets.open("ktv-processor.js"));
      if (!path.startsWith("/ads/")) return null;
      HttpURLConnection from = (HttpURLConnection) new URL("http://localhost:" + Node.port + uri.getEncodedPath()).openConnection();
      from.setRequestProperty("Authorization", "Basic " + Base64.encodeToString(("ktv:" + Node.PASSWORD).getBytes(StandardCharsets.UTF_8), Base64.NO_WRAP));
      String type = from.getContentType();
      return new WebResourceResponse(type == null ? null : type.replaceFirst(";.*", ""), null, from.getInputStream());
    } catch (IOException e) { return new WebResourceResponse("text/plain", null, null); }
  }

  private final class Pages extends WebViewClient {
    @Override public void onPageStarted(WebView v, String url, android.graphics.Bitmap icon) {
      if (!early && url.startsWith(SITE + "/")) v.evaluateJavascript(script, null);
    }

    @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest request) {
      if (!request.isForMainFrame()) return false;
      Uri uri = request.getUrl();
      String host = String.valueOf(uri.getHost());
      return !"https".equals(uri.getScheme()) || !(host.equals("consent.youtube.com") || host.equals("www.youtube.com") && "/watch".equals(uri.getPath()));
    }

    @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest request) { return own(assets, request); }

    @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail detail) { ((Activity) v.getContext()).recreate(); return true; }
  }
}
