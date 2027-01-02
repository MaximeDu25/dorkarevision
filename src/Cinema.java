package fr.orangerie.cinema2712;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.*;
import android.webkit.*;
import android.widget.*;
import android.speech.tts.*;
import android.graphics.Color;
import java.io.*;
import java.util.Locale;
import java.util.concurrent.atomic.AtomicInteger;

public final class Cinema extends Activity {
    private static final String BASE="https://appassets.androidplatform.net/";
    private WebView browser;
    private TextToSpeech voix;
    private boolean ready;
    private final AtomicInteger generation=new AtomicInteger();
    private ValueCallback<Uri[]> select;
    private String exportData;
    private byte[] pdfBytes;
    private void pdfResult(String s){
        pdfBytes=null;
        if(browser!=null)browser.evaluateJavascript("window.paperDone && paperDone("+org.json.JSONObject.quote(s)+")",null);
    }
    private boolean visible;

    @Override public void onCreate(Bundle b){
        super.onCreate(b);
        int color=Color.rgb(16,57,54);
        getWindow().setStatusBarColor(color);
        getWindow().setNavigationBarColor(color);
        FrameLayout root=new FrameLayout(this);
        root.setBackgroundColor(color);
        if(Build.VERSION.SDK_INT>=35) root.setOnApplyWindowInsetsListener((view,insets)->{
            android.graphics.Insets edges=insets.getInsets(android.view.WindowInsets.Type.systemBars()|android.view.WindowInsets.Type.displayCutout()|android.view.WindowInsets.Type.ime());
            view.setPadding(edges.left,edges.top,edges.right,edges.bottom);
            return android.view.WindowInsets.CONSUMED;
        });
        browser=new WebView(this);
        root.addView(browser,new FrameLayout.LayoutParams(-1,-1));
        setContentView(root);
        WebSettings settings=browser.getSettings();
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setDomStorageEnabled(true);
        settings.setJavaScriptEnabled(true);
        settings.setTextZoom(100);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        browser.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest r){return true;}
            @Override public WebResourceResponse shouldInterceptRequest(WebView w,WebResourceRequest r){
                String url=r.getUrl().toString();
                if(url.startsWith(BASE)){
                    String name=url.substring(BASE.length());
                    if(name.matches("(art/)?[a-zA-Z0-9_-]+\\.(js|css|html|ttf|webp|mp3)")){
                        String mime=name.endsWith(".js")?"application/javascript":name.endsWith(".html")?"text/html":name.endsWith(".css")?"text/css":name.endsWith(".mp3")?"audio/mpeg":name.endsWith(".ttf")?"font/ttf":"image/webp";
                        try{return new WebResourceResponse(mime,mime.startsWith("text")||name.endsWith(".js")?"UTF-8":null,getAssets().open(name));}
                        catch(IOException ignored){}
                    }
                }
                return new WebResourceResponse("text/plain","UTF-8",404,"Not found",null,new ByteArrayInputStream(new byte[0]));
            }
        });
        browser.setWebChromeClient(new WebChromeClient(){
            @Override public boolean onJsConfirm(WebView view,String url,String message,JsResult answer){
                if(isFinishing()||isDestroyed()){answer.cancel();return true;}
                android.app.AlertDialog dialog=new android.app.AlertDialog.Builder(Cinema.this)
                    .setTitle("L’Orangerie 2712").setIcon(getApplicationInfo().icon)
                    .setMessage(message)
                    .setNegativeButton("Annuler",(d,which)->answer.cancel())
                    .setPositiveButton("Confirmer",(d,which)->answer.confirm())
                    .setOnCancelListener(d->answer.cancel()).show();
                dialog.getButton(-1).setTextColor(Color.rgb(16,57,54));
                dialog.getButton(-2).setTextColor(Color.rgb(140,67,25));
                return true;
            }
            @Override public boolean onShowFileChooser(WebView w,ValueCallback<Uri[]> cb,FileChooserParams params){
                if(select!=null)select.onReceiveValue(null);
                select=cb;
                Intent i=new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE);
                i.setType("audio/*".equals(params.getAcceptTypes().length>0?params.getAcceptTypes()[0]:"")?"audio/*":"*/*");
                try{startActivityForResult(i,2);}catch(Exception e){select=null;cb.onReceiveValue(null);}
                return true;
            }
        });
        browser.addJavascriptInterface(new Bridge(),"Salle");
        browser.loadUrl(BASE+"index.html");
        voix=new TextToSpeech(this,status->{
            if(status!=TextToSpeech.SUCCESS||voix==null)return;
            voix.setLanguage(Locale.FRANCE);
            if(voix.getVoices()==null)return;
            Voice found=null;
            for(Voice v:voix.getVoices()){
                if(!"fr".equals(v.getLocale().getLanguage())||v.isNetworkConnectionRequired()||
                    (v.getFeatures()!=null&&v.getFeatures().contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED)))continue;
                found=v;if(Locale.FRANCE.equals(v.getLocale()))break;
            }
            if(found==null)return;
            ready=voix.setVoice(found)==TextToSpeech.SUCCESS;
            voix.setSpeechRate(.92f);
            voix.setOnUtteranceProgressListener(new UtteranceProgressListener(){
                public void onStart(String id){}
                public void onDone(String id){if(id.equals("end"+generation.get()))end();}
                public void onError(String id){if(id.endsWith(":"+generation.get())||id.equals("end"+generation.get()))end();}
            });
        });
    }
    private void end(){runOnUiThread(()->{if(browser!=null)browser.evaluateJavascript("window.lectureFinie && lectureFinie()",null);});}
    private void notifyUser(String msg){Toast.makeText(this,msg,Toast.LENGTH_LONG).show();}
    private void stop(){generation.incrementAndGet();if(voix!=null)voix.stop();}
    private final class Bridge{
        @JavascriptInterface public void silence(){runOnUiThread(()->stop());}
        @JavascriptInterface public void parler(String raw){runOnUiThread(()->{
            String text=raw;
            if(!visible||!ready){end();notifyUser("Installe une voix française hors connexion dans les réglages de synthèse vocale de la tablette puis relance l’application.");return;}
            stop();
            int gen=generation.get();
            int cut=Math.min(3000,TextToSpeech.getMaxSpeechInputLength()-1);
            int i=0;
            while(!text.isEmpty()){
                int size=Math.min(cut,text.length());
                if(size<text.length()){int space=text.lastIndexOf(' ',size);if(space>0)size=space;}
                String chunk=text.substring(0,size);
                text=text.substring(size).trim();
                String id=text.isEmpty()?"end"+gen:("part"+(i++)+":"+gen);
                if(voix.speak(chunk,TextToSpeech.QUEUE_ADD,null,id)==TextToSpeech.ERROR){end();break;}
            }
        });}
        @JavascriptInterface public void pdf(String name,String encoded){
            if(name==null||!name.matches("Orangerie-[a-z0-9-]+[.]pdf")||encoded==null||encoded.length()>24000000){
                runOnUiThread(()->pdfResult("Document trop grand. Sélectionne une lecture."));return;
            }
            byte[] bytes;
            try{bytes=android.util.Base64.decode(encoded,android.util.Base64.DEFAULT);}
            catch(Exception e){runOnUiThread(()->pdfResult("PDF incomplet."));return;}
            if(bytes.length<5||bytes[0]!='%'||bytes[1]!='P'||bytes[2]!='D'||bytes[3]!='F'){
                runOnUiThread(()->pdfResult("PDF invalide."));return;
            }
            runOnUiThread(()->{
                if(pdfBytes!=null)return;
                if(!visible){pdfResult("Retourne dans l’application et relance l’export.");return;}
                pdfBytes=bytes;
                try{startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                    .setType("application/pdf").putExtra(Intent.EXTRA_TITLE,name),3);}
                catch(Exception e){pdfResult("Aucun gestionnaire de documents disponible.");}
            });
        }
        @JavascriptInterface public void exporter(String value){runOnUiThread(()->{
            if(!visible||exportData!=null)return;
            exportData=value;
            try{startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/json").putExtra(Intent.EXTRA_TITLE,"Orangerie-2712.json"),1);}
            catch(Exception e){exportData=null;notifyUser("Aucun gestionnaire de documents disponible.");}
        });}
    }
    @Override protected void onActivityResult(int request,int result,Intent data){
        super.onActivityResult(request,result,data);
        Uri uri=result==RESULT_OK&&data!=null?data.getData():null;
        if(uri!=null&&!"content".equals(uri.getScheme()))uri=null;
        if(request==2&&select!=null){select.onReceiveValue(uri==null?null:new Uri[]{uri});select=null;}
        if(request==3){
            final byte[] bytes=pdfBytes;final Uri destination=uri;
            if(bytes==null||destination==null){pdfResult("Enregistrement annulé.");return;}
            new Thread(()->{
                try(OutputStream s=getContentResolver().openOutputStream(destination,"wt")){
                    if(s==null)throw new IOException();
                    s.write(bytes);s.flush();
                }catch(Exception e){runOnUiThread(()->pdfResult("Échec de l’écriture. Vérifie l’espace libre."));return;}
                runOnUiThread(()->pdfResult("PDF enregistré. Retrouve-le dans le dossier choisi."));
            }).start();
            return;
        }
        if(request==1){
            String export=exportData;exportData=null;
            if(uri!=null&&export!=null)try(OutputStream s=getContentResolver().openOutputStream(uri,"wt")){
                if(s==null)throw new IOException();
                s.write(export.getBytes("UTF-8"));s.flush();notifyUser("Sauvegarde exportée.");
            }catch(Exception e){notifyUser("Échec de l’export. Vérifie l’espace libre.");}
        }
    }
    @Override public void onBackPressed(){browser.evaluateJavascript("window.androidBack && androidBack()",r->{if(!"true".equals(r))moveTaskToBack(true);});}
    @Override protected void onPause(){visible=false;stop();browser.evaluateJavascript("document.querySelectorAll('audio').forEach(a=>a.pause()); window.lectureFinie && lectureFinie()",null);browser.onPause();super.onPause();}
    @Override protected void onResume(){super.onResume();visible=true;browser.onResume();}
    @Override protected void onDestroy(){stop();if(voix!=null)voix.shutdown();if(browser!=null){browser.destroy();browser=null;}super.onDestroy();}
}
