package io.github.yucheng0208.ktv;

import android.content.Context;
import android.content.SharedPreferences;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.InetAddress;
import java.net.ServerSocket;
import java.util.UUID;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;

/** The app's own server, in this process. It starts once and lives as long as the process. */
final class Node {
  static { System.loadLibrary("node"); System.loadLibrary("ktv"); }

  /** Only this app knows it, so that no other app on the device gets in. */
  static final String PASSWORD = UUID.randomUUID().toString();
  static int port;

  private static native int run(String[] environment, String[] arguments);

  static synchronized void start(Context context) throws IOException {
    if (port != 0) return;
    File code = unpack(context), data = folder(context);
    int free;
    try (ServerSocket socket = new ServerSocket(0, 1, InetAddress.getByName("127.0.0.1"))) { free = socket.getLocalPort(); }
    String[] environment = {
      "HOME=" + context.getFilesDir(), "TMPDIR=" + context.getCacheDir(), "NODE_ENV=production", "KTV_NO_AI=1", "KTV_PAGES=1",
      "KTV_DATA=" + data, "KTV_STATE=" + new File(context.getFilesDir(), "state"),
      "KTV_HOST=127.0.0.1", "KTV_PORT=" + free, "KTV_PASSWORD=" + PASSWORD,
    };
    Thread thread = new Thread(null, () -> run(environment, new String[] {"node", new File(code, "src/web/server.js").getPath()}), "node", 8 << 20);
    thread.start();
    port = free;
  }

  /** Where the songs are: KTV/Songs, reachable from a computer over USB. */
  static File folder(Context context) {
    File outside = context.getExternalFilesDir(null);
    return outside != null ? outside : context.getFilesDir();
  }

  /** Node.js needs real files, so each version unpacks its code once. */
  private static File unpack(Context context) throws IOException {
    SharedPreferences about = context.getSharedPreferences("code", Context.MODE_PRIVATE);
    long version = context.getApplicationInfo().sourceDir.hashCode() * 31L + new File(context.getApplicationInfo().sourceDir).lastModified();
    File to = new File(context.getNoBackupFilesDir(), "app");
    if (about.getLong("version", 0) == version && to.isDirectory()) return to;
    delete(to);
    byte[] buffer = new byte[1 << 16];
    try (InputStream in = context.getAssets().open("app.zip"); ZipInputStream zip = new ZipInputStream(in)) {
      for (ZipEntry entry; (entry = zip.getNextEntry()) != null; ) {
        File file = new File(to, entry.getName());
        if (!file.getCanonicalPath().startsWith(to.getCanonicalPath() + File.separator)) throw new IOException("Bad name: " + entry.getName());
        if (entry.isDirectory()) continue;
        file.getParentFile().mkdirs();
        try (FileOutputStream out = new FileOutputStream(file)) { for (int n; (n = zip.read(buffer)) > 0; ) out.write(buffer, 0, n); }
      }
    }
    about.edit().putLong("version", version).apply();
    return to;
  }

  private static void delete(File file) {
    File[] inside = file.listFiles();
    if (inside != null) for (File f : inside) delete(f);
    file.delete();
  }
}
