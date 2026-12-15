"""Renderiza a partir das tomadas de instrumentos. Execute na raiz do projeto."""
from pathlib import Path
import argparse
from urllib.request import urlopen
from urllib.parse import quote
from hashlib import sha1
from concurrent.futures import ThreadPoolExecutor
import json, subprocess
from scipy.io import wavfile
from estudio import BANK, BASE, MASTERS, R, HERE

ROOT=HERE.parents[1]
TRACKS={
 'alvorada':'Quando o céu acorda',
 'prologo':'O décimo terceiro toque',
 'aurelia':'Feira dos ventos',
 'coral':'Maré de vidro',
 'celestia':'Festa das lanternas',
 'castelo':'O relógio sem sombra',
 'batalha':'Aço e constelações',
 'umbra':'A hora de Umbra',
 'triunfo':'Três corações',
 'conves':'Cartas do convés',
 'queda':'Outra chance',
 'amanha':'Amanhã, juntos'
}
SPEECH={'lenda':'O décimo terceiro toque','dalia':'Dália em Aurélia','anselmo':'Anselmo em Porto Coral','estela':'Estela em Celéstia'}
ALBUM='Cubo Prime · Jornada Heroica'
REV='440300901dfe9275fd84e0b7763af1f8443ae62e'

def take(row):
    _,_,name,sha=row
    f=BASE/'samples'/(sha+'.wav')
    if f.is_file():return
    with urlopen('https://raw.githubusercontent.com/sgossner/VSCO-2-CE/'+REV+'/'+quote(name),timeout=65) as response:
        data=response.read()
    if sha1(b'blob %d\0'%len(data)+data).hexdigest()!=sha: raise ValueError(name)
    f.write_bytes(data)

def encode(key,title,out,release=False):
    source=MASTERS/(key+'.wav')
    rate,y=wavfile.read(source,mmap=True)
    assert rate==R and y.shape[1]==2
    db=-1.6 if key in SPEECH else -3.87 if key=='triunfo' else -2.75
    # A duração para o jogo é a do PCM antes do padding do codificador.
    out.parent.mkdir(exist_ok=True,parents=True)
    settings=['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(source)]
    if release:
        settings+=['-i',str(ROOT/'art/cubo-512.png'),'-map','0:a','-map','1:v','-c:v','copy','-disposition:v','attached_pic','-metadata:s:v','title=Cubo Prime','-metadata:s:v','comment=Cover (front)']
        settings+=['-metadata','track='+str(list(TRACKS).index(key)+1)+'/'+str(len(TRACKS))]
    meta={'title':title,'album':ALBUM,'artist':'Cubo Prime','genre':'Soundtrack','date':'2026'}
    for tag,value in meta.items():settings+=['-metadata',tag+'='+value]
    quality='256k' if release else '112k' if key in SPEECH else '160k'
    # Microfades only around the joint. Do not shorten or stretch a single beat.
    chain='volume='+str(db)+'dB'
    if key in TRACKS and key not in ('triunfo','queda','prologo'):
        chain+=f',afade=t=in:ss=0:ns=176,afade=t=out:ss={len(y)-176}:ns=176'
    pending=out.with_suffix('.tmp.mp3')
    subprocess.run(settings+['-af',chain,'-ar',str(R),'-ac','2','-c:a','libmp3lame','-compression_level','0','-b:a',quality,'-id3v2_version','3','-write_xing','1',str(pending)],check=True)
    pending.replace(out)
    return len(y)

def pack():
    config={}
    for key,title in {**TRACKS,'sinos':'Sinos de Celéstia',**SPEECH}.items():
        if key=='prologo':continue
        samples=encode(key,title,ROOT/'art'/(key+'.mp3'))
        config[key]={'titulo':title,'amostras':samples}
    (ROOT/'art/trilhas.json').write_text(json.dumps(config,indent=2,ensure_ascii=False)+'\n')
    print('Arquivos do jogo',len(config))

def release(folder):
    for n,(k,title) in enumerate(TRACKS.items(),1):encode(k,title,folder/f'{n:02d} - {title}.mp3',True)

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--baixar',action='store_true',help='Obter as tomadas CC0 da VSCO 2 CE')
    p.add_argument('--gravar',action='store_true',help='Renderizar as partituras em WAV')
    p.add_argument('--vozes',type=Path,help='Pasta com as quatro faixas de locução sem música')
    p.add_argument('--jogo',action='store_true',help='Codificar MP3 para a pasta art')
    p.add_argument('--album',type=Path,help='Pasta para as faixas do álbum instrumental')
    args=p.parse_args()
    if args.baixar:
        (BASE/'samples').mkdir(exist_ok=True,parents=True)
        with ThreadPoolExecutor(max_workers=4) as pool:
            list(pool.map(take,[v for group in BANK.values() for v in group]))
    if args.gravar:
        from ilhas import wake, fair, port, lights, stone
        from acoes import arena, umbra
        from historia import prologue, stars, dawn, short
        for song in [wake,prologue,fair,port,lights,stone,arena,umbra,short,stars,dawn]:song()
    if args.vozes:
        from historia import narrative
        narrative(args.vozes)
    if args.jogo:pack()
    if args.album:release(args.album)
