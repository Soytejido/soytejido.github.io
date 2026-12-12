/* © 2026 Adrián Herrera. Todos los derechos reservados. Soy Tejido by Adrián Herrera. Ver LICENSE. */
package io.github.soytejido.twa;

import android.app.Activity;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.widget.Toast;

/** Recibe soytejido://recordar?h=21&m=0&t=...&b=...&c=...&ok=...&no=... (o soytejido://quitar) desde la app web,
 *  pide permiso para avisos (Android 13+) y programa el recordatorio diario. No usa internet. */
public class RecordatorioActivity extends Activity {
  private Uri u;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    u = getIntent() == null ? null : getIntent().getData();
    if (u == null) { finish(); return; }
    SharedPreferences sp = RecordatorioReceiver.prefs(this);
    if ("quitar".equals(u.getHost())) {
      sp.edit().putBoolean("on", false).apply();
      RecordatorioReceiver.cancelar(this);
      aviso("ok", "Aviso quitado");
      finish();
      return;
    }
    sp.edit().putBoolean("on", true)
      .putInt("h", num("h", 21, 23)).putInt("m", num("m", 0, 59))
      .putString("t", txt("t", "¿Cómo te sientes hoy?"))
      .putString("b", txt("b", "Tómate un minuto para nombrar tu emoción."))
      .putString("c", txt("c", "Recordatorio diario")).apply();
    if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission("android.permission.POST_NOTIFICATIONS") != PackageManager.PERMISSION_GRANTED) {
      requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, 7);
      return;
    }
    listo();
  }

  @Override public void onRequestPermissionsResult(int code, String[] p, int[] r) {
    if (r.length > 0 && r[0] == PackageManager.PERMISSION_GRANTED) listo();
    else { aviso("no", "Sin permiso para avisos. Puedes darlo en los ajustes del teléfono."); finish(); }
  }

  private void listo() {
    RecordatorioReceiver.programar(this);
    aviso("ok", "Recordatorio activado");
    finish();
  }

  private void aviso(String k, String def) { Toast.makeText(getApplicationContext(), txt(k, def), Toast.LENGTH_LONG).show(); }

  private String txt(String k, String def) {
    String v = u.getQueryParameter(k);
    if (v == null || v.trim().isEmpty()) return def;
    return v.length() > 140 ? v.substring(0, 140) : v;
  }

  private int num(String k, int def, int max) {
    try { int v = Integer.parseInt(u.getQueryParameter(k)); return v < 0 || v > max ? def : v; } catch (Exception e) { return def; }
  }
}
