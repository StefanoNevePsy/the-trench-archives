package io.github.stefanonevepsy.trench;

import android.app.Activity;
import android.os.Bundle;
import android.webkit.*;
import android.view.*;
import java.io.*;

public class Archive extends Activity {
    private WebView web;
    private Updates updates;
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        updates=new Updates(this);
        web = new WebView(this);
        web.setBackgroundColor(0xff171112);
        WebSettings settings = web.getSettings();
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView w, WebResourceRequest r) {
                if(r.isForMainFrame() && r.hasGesture() && "trench://updates".equals(r.getUrl().toString()))updates.check(true);
                return true;
            }
            @Override public void onPageFinished(WebView w,String url){
                w.evaluateJavascript("if(!document.getElementById('apkUpdate'))document.querySelector('footer').insertAdjacentHTML('beforebegin','<p><a id=apkUpdate style=color:#ebca8b href=trench://updates>Verifica aggiornamenti</a></p>')",null);
                updates.check(false);
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView w, WebResourceRequest r) {
                if ("https".equals(r.getUrl().getScheme()) && "appassets.androidplatform.net".equals(r.getUrl().getHost())) {
                    String path = r.getUrl().getPath();
                    if (path != null && path.matches("/(index[.]html|(cards|lab|lab/maps|lab/packed)/[a-zA-Z0-9_-]+[.](jpg|png|webp|hdr))")) {
                        String type = path.endsWith(".html") ? "text/html" : path.endsWith(".hdr") ? "application/octet-stream" :
                            path.endsWith(".jpg") ? "image/jpeg" : path.endsWith(".png") ? "image/png" : "image/webp";
                        try { return new WebResourceResponse(type, type.equals("text/html") ? "UTF-8" : null, getAssets().open(path.substring(1))); }
                        catch(IOException ignored) {}
                    }
                }
                return new WebResourceResponse("text/plain","UTF-8",404,"Not Found",null,null);
            }
        });
        android.widget.FrameLayout root = new android.widget.FrameLayout(this);
        root.setBackgroundColor(0xff171112);
        root.addView(web);
        setContentView(root);
        if (android.os.Build.VERSION.SDK_INT >= 30) {
            root.setOnApplyWindowInsetsListener((v,insets)->{
                android.graphics.Insets bars=insets.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout());
                v.setPadding(bars.left,bars.top,bars.right,bars.bottom);
                return WindowInsets.CONSUMED;
            });
            getWindow().setDecorFitsSystemWindows(false);
        }
        web.loadUrl("https://appassets.androidplatform.net/index.html");
    }
    @Override public void onBackPressed(){
        web.evaluateJavascript("typeof backAction==='function' && backAction()", value->{
            if (!"true".equals(value)) finish();
        });
    }
    @Override protected void onPause(){web.onPause();super.onPause();}
    @Override protected void onResume(){super.onResume();web.onResume();updates.resume();}
}
