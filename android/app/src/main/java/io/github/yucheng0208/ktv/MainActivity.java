package io.github.yucheng0208.ktv;

import android.Manifest;
import android.app.Activity;
import android.content.ClipData;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.OpenableColumns;
import android.util.Log;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.ConsoleMessage;
import android.webkit.HttpAuthHandler;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.ImageView;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.InetSocketAddress;
import java.net.Socket;

/** One full-screen page: the karaoke screen that the server in this app shows. */
public final class MainActivity extends Activity {
  private static final int MICROPHONE = 1, FILES = 2;
  private WebView web;
  private final Stage[] stages = new Stage[2]; // the second loads the next song behind casual music
  private FrameLayout parent;
  private PermissionRequest asked;

  @Override protected void onCreate(Bundle saved) {
    super.onCreate(saved);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    if (Build.VERSION.SDK_INT >= 28) getWindow().getAttributes().layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
    WebView.setWebContentsDebuggingEnabled((getApplicationInfo().flags & android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE) != 0); // for the tests
    web = new WebView(this);
    web.setBackgroundColor(Color.TRANSPARENT);
    ImageView logo = new ImageView(this);
    logo.setImageResource(R.mipmap.ic_launcher);
    int size = Math.round(120 * getResources().getDisplayMetrics().density);
    FrameLayout all = new FrameLayout(this);
    all.setBackgroundColor(0xFF05021A);
    all.addView(logo, new FrameLayout.LayoutParams(size, size, android.view.Gravity.CENTER));
    all.addView(web, new FrameLayout.LayoutParams(-1, -1));
    parent = all;
    stages[0] = new Stage(this, all, web, 0);
    setContentView(all);
    web.requestFocus(); // for remote controls
    setUpPage();
    new Thread(this::startServer).start();
  }

  private void startServer() {
    try {
      Node.start(getApplicationContext());
      for (int i = 0; i < 600; i++) {
        try (Socket socket = new Socket()) {
          socket.connect(new InetSocketAddress("127.0.0.1", Node.port), 200);
          runOnUiThread(() -> { if (!isDestroyed()) web.loadUrl(home()); });
          return;
        } catch (IOException notYet) { Thread.sleep(100); }
      }
      Log.e("KTV", "The server did not start");
    } catch (IOException | InterruptedException e) { Log.e("KTV", "Could not start", e); }
  }

  private void toStage(String message) {
    int n;
    try { n = new org.json.JSONObject(message).optInt("n") == 1 ? 1 : 0; } catch (org.json.JSONException e) { return; }
    if (isDestroyed()) return;
    if (stages[n] == null) stages[n] = new Stage(this, parent, web, n);
    stages[n].receive(message);
  }

  private static String home() { return "http://localhost:" + Node.port + "/"; }
  private static boolean isHome(Uri uri) { return "localhost".equals(uri.getHost()) && uri.getPort() == Node.port; }

  private void setUpPage() {
    WebSettings settings = web.getSettings();
    settings.setJavaScriptEnabled(true);
    settings.setDomStorageEnabled(true);
    settings.setMediaPlaybackRequiresUserGesture(false);
    settings.setAllowFileAccess(false);
    settings.setAllowContentAccess(false);
    settings.setTextZoom(100);
    settings.setSupportZoom(false);
    web.setOverScrollMode(View.OVER_SCROLL_NEVER);
    // Only the app's own pages are ever shown here.
    web.addJavascriptInterface(new Object() {
      @JavascriptInterface public void addFiles() { runOnUiThread(MainActivity.this::pickFiles); }
      @JavascriptInterface public void stage(String message) { runOnUiThread(() -> toStage(message)); }
    }, "ktvAndroid");
    web.setWebViewClient(new WebViewClient() {
      @Override public void onReceivedHttpAuthRequest(WebView view, HttpAuthHandler handler, String host, String realm) {
        if (host.startsWith("localhost") && "KTV".equals(realm) && handler.useHttpAuthUsernamePassword()) handler.proceed("ktv", Node.PASSWORD); else handler.cancel();
      }
      @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
        Uri uri = request.getUrl();
        if (isHome(uri)) return false;
        if (!request.isForMainFrame()) return true;
        if ("https".equals(uri.getScheme()) && request.hasGesture()) {
          try { startActivity(new Intent(Intent.ACTION_VIEW, uri)); } catch (android.content.ActivityNotFoundException nothingOpensIt) { Log.w("KTV", "No browser"); }
        }
        return true;
      }
      @Override public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) { recreate(); return true; }
    });
    web.setWebChromeClient(new WebChromeClient() {
      @Override public void onPermissionRequest(PermissionRequest request) {
        if (!isHome(request.getOrigin()) || !java.util.Arrays.asList(request.getResources()).contains(PermissionRequest.RESOURCE_AUDIO_CAPTURE)) { request.deny(); return; }
        if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) { grant(request); return; }
        asked = request;
        requestPermissions(new String[] {Manifest.permission.RECORD_AUDIO}, MICROPHONE);
      }
      @Override public boolean onConsoleMessage(ConsoleMessage m) {
        if (m.messageLevel() == ConsoleMessage.MessageLevel.ERROR) Log.w("KTV-page", m.message() + " (" + m.sourceId() + ":" + m.lineNumber() + ")");
        return true;
      }
    });
  }

  private static void grant(PermissionRequest request) { request.grant(new String[] {PermissionRequest.RESOURCE_AUDIO_CAPTURE}); }

  @Override public void onRequestPermissionsResult(int code, String[] permissions, int[] results) {
    if (code != MICROPHONE || asked == null) return;
    if (results.length > 0 && results[0] == PackageManager.PERMISSION_GRANTED) grant(asked); else asked.deny();
    asked = null;
  }

  // --- Songs, lyrics, pictures and lists of the user's own ---

  private void pickFiles() {
    Intent pick = new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*").putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
    try { startActivityForResult(pick, FILES); } catch (android.content.ActivityNotFoundException e) { Log.w("KTV", "No file picker"); }
  }

  @Override protected void onActivityResult(int code, int result, Intent data) {
    if (code != FILES || result != RESULT_OK || data == null) return;
    ClipData many = data.getClipData();
    Uri[] files = new Uri[many != null ? many.getItemCount() : 1];
    for (int i = 0; i < files.length; i++) files[i] = many != null ? many.getItemAt(i).getUri() : data.getData();
    new Thread(() -> { for (Uri uri : files) if (uri != null) copy(uri); }).start();
  }

  private void copy(Uri uri) {
    String name = null;
    try (Cursor found = getContentResolver().query(uri, new String[] {OpenableColumns.DISPLAY_NAME}, null, null, null)) {
      if (found != null && found.moveToFirst()) name = found.getString(0);
    }
    if (name == null) return;
    name = name.replaceAll("[\\\\/:*?\"<>|\\p{Cntrl}]", " ").replaceFirst("^[.\\s]+", "").trim();
    if (name.isEmpty()) return;
    // Pictures are for the empty stage, everything else belongs to the songs.
    boolean picture = name.toLowerCase(java.util.Locale.ROOT).matches(".*\\.(jpe?g|png|webp|gif|avif)");
    File folder = new File(Node.folder(this), picture || name.equals("marquee.txt") ? "KTV" : "KTV/Songs");
    folder.mkdirs();
    File part = new File(folder, "." + name + ".part");
    byte[] buffer = new byte[1 << 16];
    try (InputStream in = getContentResolver().openInputStream(uri); FileOutputStream out = new FileOutputStream(part)) {
      for (int n; (n = in.read(buffer)) > 0; ) out.write(buffer, 0, n);
      if (!part.renameTo(new File(folder, name))) throw new IOException("Could not name " + name);
    } catch (IOException | RuntimeException e) { part.delete(); Log.e("KTV", "Could not copy", e); }
  }

  // --- The window ---

  @Override public void onWindowFocusChanged(boolean focus) {
    super.onWindowFocusChanged(focus);
    if (!focus) return;
    if (Build.VERSION.SDK_INT >= 30) {
      getWindow().setDecorFitsSystemWindows(false);
      WindowInsetsController bars = getWindow().getInsetsController();
      if (bars == null) return;
      bars.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
      bars.hide(WindowInsets.Type.systemBars());
    } else getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
      | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
  }

  /** Before the page, which would keep the key for itself. */
  @Override public boolean dispatchKeyEvent(android.view.KeyEvent event) {
    if (event.getKeyCode() != android.view.KeyEvent.KEYCODE_BACK) return super.dispatchKeyEvent(event);
    if (event.getAction() == android.view.KeyEvent.ACTION_UP && !event.isCanceled()) onBackPressed();
    return true;
  }

  /** Back closes what is open; otherwise the app steps aside and the music goes on. */
  @SuppressWarnings("deprecation")
  @Override public void onBackPressed() {
    web.evaluateJavascript("(window.ktvBack && ktvBack()) || false", (done) -> { if (!"true".equals(done)) moveTaskToBack(true); });
  }

  @Override protected void onDestroy() { for (Stage stage : stages) if (stage != null) stage.destroy(); web.destroy(); super.onDestroy(); }
}
