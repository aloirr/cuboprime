"""Confere o APK entregue, os arquivos públicos, os intervalos de mídia e a assinatura."""
from pathlib import Path
from tempfile import TemporaryDirectory
from hashlib import sha256
import argparse, json, os, subprocess, zipfile, re, xml.etree.ElementTree as ET

root = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('apk', type=Path)
parser.add_argument('--oficial', action='store_true', help='exige o certificado e o arquivo da versão publicada')
args = parser.parse_args()
apk = args.apk.resolve()
tools = Path(os.environ['ANDROID_HOME']) / 'build-tools/36.0.0'
src = root / 'app/src/main'
web = src / 'assets/www'
files = sorted(p.relative_to(web).as_posix() for p in web.rglob('*') if p.is_file())
with zipfile.ZipFile(apk) as z:
    assert not z.testzip()
    assert len(set(z.namelist())) == len(z.namelist())
    assert {'classes.dex', 'res/layout/carregando.xml', 'res/layout/retomar.xml'}.issubset(z.namelist())
    assert set(k for k in z.namelist() if k.startswith('assets/')) == {'assets/www/'+p for p in files}
    assert not any(p.endswith(('.p12','.jks','.pem','.key','.env','.java','.ts','.map','.tar','.zip')) for p in z.namelist())
    assert len([p for p in files if p.endswith('.mp3')]) == 16
    assert {'vitoria.mp4','jardins.mp4','thathyany.webp','reencontro.webp','elenco.webp','moradores.webp','noronha.webp'}.issubset(files)
    for path in files:
        item = 'assets/www/'+path
        assert (web/path).read_bytes() == z.read(item)
        if path.endswith(('.mp3','.mp4')):
            assert z.getinfo(item).compress_type == zipfile.ZIP_STORED
    js = z.read('assets/www/app.js')
    html = z.read('assets/www/index.html')
    assert b'cuboVoltar' in js and b'cuboGuardar' in js
    assert b'/api/room' in js and b'/musica/' in js
    assert b'cubo-offline.js' not in js and b'android.webkit' not in js
    assert b'jogo.webmanifest' not in html and b'CP_LOCAL=true' not in html
    assert '/app.js' in html.decode() and 'src="http:' not in html.decode()
    assert b'blob:' in js
    refs = re.findall(rb'url\(/([a-z0-9.\-]+)\)',z.read('assets/www/styles.css'))
    assert len(set(refs)) >= 8
    assert all(path.decode() in files for path in refs)
with TemporaryDirectory() as folder:
    names=Path(folder)/'assets.txt'
    names.write_text('\n'.join(files))
    subprocess.run(['java','-m','jdk.compiler/com.sun.tools.javac.Main','-d',folder,str(src/'java/br/com/cuboprime/jornada/Assets.java'),str(src/'java/br/com/cuboprime/jornada/LaunchGuard.java'),str(root/'tests/AssetsTest.java')],check=True)
    subprocess.run(['java','-cp',folder,'br.com.cuboprime.jornada.AssetsTest',str(names)],check=True)
subprocess.run([tools/'zipalign','-P','16','-c','4',apk],check=True)
sig=subprocess.check_output([tools/'apksigner','verify','--verbose','--print-certs',apk],text=True)
assert 'v2): true' in sig and 'v3): true' in sig
info=subprocess.check_output([tools/'aapt2','dump','badging',apk],text=True)
manifest=ET.parse(src/'AndroidManifest.xml').getroot()
android='{http://schemas.android.com/apk/res/android}'
for field in ['versionCode', 'versionName']:
    assert field+"='"+manifest.get(android+field)+"'" in info
assert manifest.find('application').get(android+'usesCleartextTraffic')=='false'
assert manifest.find('application').get(android+'allowBackup')=='false'
assert "minSdkVersion:'26'" in info and "targetSdkVersion:'36'" in info
assert "launchable-activity: name='br.com.cuboprime.jornada.JornadaActivity'" in info
assert re.findall(r"uses-permission: name='([^']+)'",info)==[
    'android.permission.INTERNET','android.permission.RECORD_AUDIO','android.permission.MODIFY_AUDIO_SETTINGS']
assert any(x.get(android+'name')=='android.hardware.microphone' and x.get(android+'required')=='false' for x in manifest.findall('uses-feature'))
assert b'getUserMedia' in js and b'RTCPeerConnection' in js and b'cuboEncerrarVoz' in js
assert 'application-debuggable' not in info
print('Assinaturas v2 e v3, alinhamento e manifesto conferidos. Permissões conferidas para internet, microfone e áudio.')
digest = sha256(apk.read_bytes()).hexdigest()
if args.oficial:
    versao = manifest.get(android+'versionName')
    nome = f'Cubo-Prime-{versao}.apk'
    pasta = root.parent/'distribuicao'
    esperado, arquivo = (pasta/(nome+'.sha256')).read_text().split()
    dados = json.loads((pasta/(nome+'.json')).read_text())
    if arquivo != nome or digest != esperado or dados['bytes'] != apk.stat().st_size:
        raise SystemExit('O arquivo difere do instalador oficial.')
    certificado = dados['certificadoSha256']
    if not re.fullmatch(r'[a-f0-9]{64}', certificado) or f'Signer #1 certificate SHA-256 digest: {certificado}' not in sig.splitlines():
        raise SystemExit('O certificado não é o da distribuição oficial.')
    print('Arquivo, tamanho e certificado da distribuição oficial conferidos.')
print('SHA-256',digest)
