package br.com.cuboprime.jornada;

import android.app.Activity;
import android.app.Instrumentation;
import android.content.Context;
import android.content.res.AssetFileDescriptor;
import android.content.res.AssetManager;
import android.graphics.BitmapFactory;
import android.media.MediaMetadataRetriever;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import java.io.InputStream;
import java.util.Collections;
import java.util.Map;
import java.util.Arrays;
import java.io.DataInputStream;

// Executado com chave descartável e UID separado, sem permissões e sem acesso aos dados salvos.
// O teste chama as mesmas classes de leitura sobre os recursos públicos do APK já instalado.
public final class Prova extends Instrumentation {
    static final class Request implements WebResourceRequest {
        final Uri uri;
        final String method,range;
        Request(String path,String method,String range) {
            this.uri=Uri.parse(Assets.START+path); this.method=method; this.range=range;
        }
        public Uri getUrl(){ return uri; }
        public boolean hasGesture(){ return false; }
        public boolean isForMainFrame(){ return "/".equals(uri.getPath()); }
        public boolean isRedirect(){ return false; }
        public String getMethod(){ return method; }
        public Map<String,String> getRequestHeaders(){
            return range==null?Collections.emptyMap():Collections.singletonMap("Range",range);
        }
    }
    static void ok(boolean good,String place) {
        if(!good)throw new AssertionError(place);
    }
    private void mark(String msg) {
        Bundle b=new Bundle();
        b.putString("ensaio",msg);
        sendStatus(1,b);
    }
    @Override public void onCreate(Bundle args) {
        super.onCreate(args);
        start();
    }
    private void check(GameClient client,AssetManager a,String name) throws Exception {
        WebResourceResponse res=client.shouldInterceptRequest(null,new Request(name,"GET",null));
        ok(res.getStatusCode()==200,name);
        ok(res.getMimeType().equals(Assets.mime(name)),name+" tipo");
        try(InputStream in=res.getData()) {
            if(name.endsWith(".webp")||name.endsWith(".png")) {
                BitmapFactory.Options opt=new BitmapFactory.Options();
                opt.inJustDecodeBounds=true;
                BitmapFactory.decodeStream(in,null,opt);
                ok(opt.outWidth>0&&opt.outHeight>0,"imagem "+name);
            } else {
                ok(in.read()>=0,"primeiro byte "+name);
            }
        }
        if(!name.endsWith(".mp4")&&!name.endsWith(".mp3")) return;
        res=client.shouldInterceptRequest(null,new Request(name,"GET","bytes=127-638"));
        ok(res.getStatusCode()==206,"trecho "+name);
        byte[] piece=new byte[512],expected=new byte[512];
        try(DataInputStream in=new DataInputStream(res.getData());
            DataInputStream file=new DataInputStream(a.open("www/"+name))) {
            in.readFully(piece);
            ok(in.read()==-1,"excesso "+name);
            ok(file.skipBytes(127)==127,"ponteiro "+name);
            file.readFully(expected);
            ok(Arrays.equals(piece,expected),"conteúdo "+name);
        }
        try(AssetFileDescriptor file=a.openFd("www/"+name)) {
            long size=file.getLength();
            res=client.shouldInterceptRequest(null,new Request(name,"HEAD",null));
            ok(res.getStatusCode()==200&&res.getData().read()==-1,"HEAD "+name);
            ok(String.valueOf(size).equals(res.getResponseHeaders().get("Content-Length")),"tamanho "+name);
            res=client.shouldInterceptRequest(null,new Request(name,"GET","bytes="+size+"-"));
            ok(res.getStatusCode()==416,"fora do intervalo "+name);
        }
    }
    @Override public void onStart() {
        Bundle result=new Bundle();
        try {
            Context apk=getTargetContext().createPackageContext("br.com.cuboprime.jornada",0);
            AssetManager a=apk.getAssets();
            GameClient client=new GameClient(a,()->{},()->{});
            WebResourceResponse root=client.shouldInterceptRequest(null,new Request("","GET",null));
            ok(root.getStatusCode()==200&&root.getResponseHeaders().containsKey("Content-Security-Policy"),"título");
            root.getData().close();
            ok(client.shouldInterceptRequest(null,new Request("api/room","POST",null))==null,"POST da sala");
            ok(client.shouldInterceptRequest(null,new Request("app.js?x=1","GET",null)).getStatusCode()==403,"consulta");
            mark("Página inicial e roteamento passaram");
            int n=0;
            for(String name:a.list("www"))if(!name.equals("musica")){
                check(client,a,name); n++;
            }
            mark("Arquivos da raiz e dimensões das imagens passaram");
            for(String name:a.list("www/musica")){
                check(client,a,"musica/"+name); n++;
            }
            ok(n==38,"quantidade");
            mark("38 recursos conferidos. Intervalos, tamanho e posição de leitura das 17 mídias passaram");
            for(String name:new String[]{"musica/batalha.mp3","vitoria.mp4"}) {
                MediaMetadataRetriever meta=new MediaMetadataRetriever();
                try(AssetFileDescriptor fd=a.openFd("www/"+name)) {
                    meta.setDataSource(fd.getFileDescriptor(),fd.getStartOffset(),fd.getLength());
                    String duration=meta.extractMetadata(MediaMetadataRetriever.METADATA_KEY_DURATION);
                    ok(Integer.parseInt(duration)>0,"duração");
                    String detail="";
                    if(name.endsWith("mp4")){
                        detail=meta.extractMetadata(MediaMetadataRetriever.METADATA_KEY_VIDEO_WIDTH)+"x"+meta.extractMetadata(MediaMetadataRetriever.METADATA_KEY_VIDEO_HEIGHT);
                        ok(detail.equals("768x432"),"dimensões do vídeo");
                    }
                    mark(name+" "+duration+" ms "+detail);
                } finally { meta.release(); }
            }
            result.putString("resultado","OK. Leitura nativa e metadados do conteúdo do APK.");
            finish(Activity.RESULT_OK,result);
        } catch(Throwable failure) {
            result.putString("erro",failure.toString().substring(0,Math.min(failure.toString().length(),180)));
            finish(Activity.RESULT_CANCELED,result);
        }
    }
}
