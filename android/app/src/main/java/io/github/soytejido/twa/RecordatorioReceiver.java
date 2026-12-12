/* © 2026 Adrián Herrera. Todos los derechos reservados. Soy Tejido by Adrián Herrera. Ver LICENSE. */
package io.github.soytejido.twa;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Build;
import java.util.Calendar;

/** Muestra el aviso diario y programa el siguiente. También reprograma tras reiniciar o cambiar la hora del teléfono. */
public class RecordatorioReceiver extends BroadcastReceiver {
  static final String AVISAR = "io.github.soytejido.twa.AVISAR";
  static final String CANAL = "diario";

  static SharedPreferences prefs(Context c) { return c.getSharedPreferences("recordatorio", Context.MODE_PRIVATE); }

  private static int flags() { return PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0); }

  private static PendingIntent alarma(Context c) {
    Intent i = new Intent(c, RecordatorioReceiver.class).setAction(AVISAR);
    return PendingIntent.getBroadcast(c, 1, i, flags());
  }

  static void programar(Context c) {
    SharedPreferences sp = prefs(c);
    if (!sp.getBoolean("on", false)) return;
    Calendar t = Calendar.getInstance();
    t.set(Calendar.HOUR_OF_DAY, sp.getInt("h", 21));
    t.set(Calendar.MINUTE, sp.getInt("m", 0));
    t.set(Calendar.SECOND, 0);
    t.set(Calendar.MILLISECOND, 0);
    if (t.getTimeInMillis() <= System.currentTimeMillis() + 30000) t.add(Calendar.DAY_OF_YEAR, 1);
    AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
    if (am == null) return;
    if (Build.VERSION.SDK_INT >= 23) am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t.getTimeInMillis(), alarma(c));
    else am.set(AlarmManager.RTC_WAKEUP, t.getTimeInMillis(), alarma(c));
  }

  static void cancelar(Context c) {
    AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
    if (am != null) am.cancel(alarma(c));
  }

  @Override public void onReceive(Context c, Intent intent) {
    SharedPreferences sp = prefs(c);
    if (!sp.getBoolean("on", false)) return;
    if (AVISAR.equals(intent.getAction())) mostrar(c, sp);
    programar(c);
  }

  private static void mostrar(Context c, SharedPreferences sp) {
    NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
    if (nm == null) return;
    Notification.Builder b;
    if (Build.VERSION.SDK_INT >= 26) {
      nm.createNotificationChannel(new NotificationChannel(CANAL, sp.getString("c", "Recordatorio diario"), NotificationManager.IMPORTANCE_DEFAULT));
      b = new Notification.Builder(c, CANAL);
    } else b = new Notification.Builder(c);
    Intent abrir = new Intent(Intent.ACTION_VIEW, Uri.parse("https://soytejido.github.io/#hoy"))
      .setClassName(c, "com.google.androidbrowserhelper.trusted.LauncherActivity")
      .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
    b.setSmallIcon(R.drawable.ic_aviso)
      .setColor(0xFF6E5BD6)
      .setContentTitle(sp.getString("t", "¿Cómo te sientes hoy?"))
      .setContentText(sp.getString("b", "Tómate un minuto para nombrar tu emoción."))
      .setAutoCancel(true)
      .setContentIntent(PendingIntent.getActivity(c, 2, abrir, flags()));
    nm.notify(7, b.build());
  }
}
