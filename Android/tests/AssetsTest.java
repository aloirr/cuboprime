package br.com.cuboprime.jornada;

import java.util.Arrays;
import java.util.List;
import java.nio.file.Files;
import java.nio.file.Paths;

public final class AssetsTest {
    private static void require(boolean pass, String label) {
        if (!pass) throw new AssertionError(label);
    }
    public static void main(String[] args) throws Exception {
        List<String> files=Files.readAllLines(Paths.get(args[0]));
        long now=1_800_000_000_000L;
        require(!LaunchGuard.interrupted(0,now),"primeira abertura");
        require(LaunchGuard.interrupted(now-1,now),"reinício rápido");
        require(LaunchGuard.interrupted(now-5*60_000,now),"interrupção recente");
        require(!LaunchGuard.interrupted(now-15*60_000,now),"tentativa vencida");
        require(!LaunchGuard.interrupted(now+1,now),"relógio corrigido");
        require(Assets.isGame("https",Assets.HOST),"origem permitida");
        require(!Assets.isGame("http",Assets.HOST),"conexão sem HTTPS");
        require(!Assets.isGame("https",Assets.HOST+".example"),"outro domínio");
        require(!Assets.isGame("https","usuario@"+Assets.HOST),"autoridade ambígua");
        require(!Assets.isGame("https",Assets.HOST+":8080"),"outra porta");
        require(Assets.isRoom("/api/room","POST"),"sala");
        require(!Assets.isRoom("/api/room","GET"),"método de sala incorreto");
        require(!Assets.isRoom("/app.js","POST"),"post de arquivo");
        require(Assets.filename("/").equals("index.html"),"início");
        for (String file:files) {
            require(file.equals(Assets.filename("/"+file)),"caminho "+file);
            require(Assets.mime(file)!=null,"tipo "+file);
        }
        for (String path : new String[]{"/musica/../app.js","//index.html","/%2e%2e/abc","/other/index.html","/private","/app.js?x=1"}) {
            require(Assets.filename(path)==null,"somente recursos fixos");
        }
        require(Assets.mime("outra.ext")==null,"tipo não previsto");
        require(Arrays.equals(Assets.range("bytes=0-1",100),new int[]{0,1}),"primeiros bytes");
        require(Arrays.equals(Assets.range("bytes=97-",100),new int[]{97,99}),"continuação");
        require(Arrays.equals(Assets.range("bytes=-2",100),new int[]{98,99}),"sufixo");
        require(Arrays.equals(Assets.range("bytes=0-150",100),new int[]{0,99}),"recorte");
        for (String part:new String[]{"bytes=100-","bytes=-0","bytes=8-4","bytes=99999999999-"}) {
            require(Assets.range(part,100).length==0,"fora do tamanho");
        }
        System.out.println("OK. Tipos de "+files.size()+" arquivos, origem, rotas, métodos, intervalos e retomada após interrupção.");
    }
}
