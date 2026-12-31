package io.github.stefanonevepsy.trench;
import android.app.*;
import android.content.*;
import android.content.pm.*;
import android.net.Uri;
import android.provider.Settings;
import android.widget.Toast;
import java.io.*;
import java.net.*;
import java.security.MessageDigest;
import java.util.Arrays;
import org.json.JSONObject;

final class Updates {
    private static final String BASE="https://github.com/StefanoNevePsy/the-trench-archives/releases/";
    private final Activity host;
    private final SharedPreferences prefs;
    private final PackageManager pm;
    private final PackageInfo current;
    private boolean busy, awaiting;
    private int code;
    private String hash;
    private final File file;
    Updates(Activity host) {
        this.host=host;
        prefs=host.getSharedPreferences("updates",0);
        pm=host.getPackageManager();
        file=new File(host.getCacheDir(),"update.apk");
        try { current=pm.getPackageInfo(host.getPackageName(),PackageManager.GET_SIGNATURES); }
        catch(PackageManager.NameNotFoundException e){throw new IllegalStateException(e);}
    }
    private void ui(Runnable r){
        host.runOnUiThread(()->{if(!host.isFinishing()&&!host.isDestroyed())r.run();});
    }
    private void message(String s){Toast.makeText(host,s,Toast.LENGTH_LONG).show();}
    private static String transfer(String url,int max,OutputStream out) throws Exception {
        HttpURLConnection conn=(HttpURLConnection)new URL(url).openConnection();
        conn.setConnectTimeout(12000);
        conn.setReadTimeout(25000);
        conn.setUseCaches(false);
        try {
            if(conn.getResponseCode()!=200||!"https".equals(conn.getURL().getProtocol()))throw new IOException();
            MessageDigest d=MessageDigest.getInstance("SHA-256");
            try(InputStream in=conn.getInputStream()){
                byte[] b=new byte[32768]; int n;
                while((n=in.read(b))!=-1){
                    max-=n;if(max<0)throw new IOException();
                    d.update(b,0,n);out.write(b,0,n);
                }
            }
            StringBuilder hex=new StringBuilder();
            for(byte b:d.digest())hex.append(String.format("%02x",b&255));
            return hex.toString();
        } finally {conn.disconnect();}
    }
    void check(boolean manual){
        if(busy){if(manual)message("Controllo o download in corso");return;}
        long age=System.currentTimeMillis()-prefs.getLong("checked",0);
        if(!manual&&age>=0&&age<86400000L)return;
        busy=true;
        if(manual)message("Cerco aggiornamenti…");
        new Thread(()->{
            try {
                ByteArrayOutputStream data=new ByteArrayOutputStream();
                transfer(BASE+"latest/download/update.json",4096,data);
                JSONObject info=new JSONObject(data.toString("UTF-8"));
                int next=info.getInt("versionCode");
                String digest=info.getString("sha256");
                if(next<1||!digest.matches("[a-f0-9]{64}"))throw new IOException();
                ui(()->{
                    busy=false;
                    prefs.edit().putLong("checked",System.currentTimeMillis()).apply();
                    if(next<=current.versionCode){
                        if(manual)message("Versione aggiornata · "+current.versionName);
                        return;
                    }
                    code=next;hash=digest;
                    new AlertDialog.Builder(host).setTitle("Aggiornamento disponibile")
                        .setMessage("Scaricare e installare la build "+next+" da GitHub? Le carte e i record verranno mantenuti.")
                        .setNegativeButton("Più tardi",null)
                        .setPositiveButton("Aggiorna",(d,w)->install()).show();
                });
            }catch(Exception e){ui(()->{busy=false;if(manual)message("Verifica non riuscita. Riprova quando sei online.");});}
        }).start();
    }
    void resume(){
        if(awaiting){awaiting=false;if(pm.canRequestPackageInstalls())install();else message("Installazione non autorizzata");}
    }
    private void install(){
        if(busy)return;
        if(!pm.canRequestPackageInstalls()){
            try{
                awaiting=true;
                host.startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,Uri.parse("package:"+host.getPackageName())));
            }catch(Exception e){awaiting=false;message("Autorizza l’installazione nelle impostazioni di Android");}
            return;
        }
        busy=true;message("Download dell’aggiornamento…");
        new Thread(()->{
            try {
                try(OutputStream out=new FileOutputStream(file)){
                    if(!hash.equals(transfer(BASE+"download/android-"+code+"/Trench-Archives.apk",100*1024*1024,out)))throw new IOException();
                }
                PackageInfo apk=pm.getPackageArchiveInfo(file.getPath(),PackageManager.GET_SIGNATURES);
                if(apk==null||!current.packageName.equals(apk.packageName)||apk.versionCode!=code||
                   code<=current.versionCode||current.signatures==null||current.signatures.length==0||
                   !Arrays.equals(current.signatures,apk.signatures))throw new SecurityException();
                ui(()->{
                    busy=false;
                    try{
                        Intent intent=new Intent(Intent.ACTION_VIEW)
                            .setDataAndType(Uri.parse("content://"+host.getPackageName()+".update/update.apk"),"application/vnd.android.package-archive")
                            .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                        host.startActivity(intent);
                    }catch(Exception e){message("Impossibile aprire il programma di installazione");}
                });
            }catch(Exception e){file.delete();ui(()->{busy=false;message("Download o verifica dell’APK non riusciti");});}
        }).start();
    }
}
