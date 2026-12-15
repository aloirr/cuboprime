"""Mesa do Cubo Prime. Leitura direta de tomadas WAV, edição e mixagem estéreo."""
from pathlib import Path
from functools import lru_cache
import hashlib, json, math, os, re, warnings
from scipy import signal, ndimage
from scipy.io import wavfile
import numpy as np

R = 44100
HERE = Path(__file__).resolve().parent
BANK = json.loads((HERE/'banco.json').read_text())
BASE = Path(os.environ.get('CUBO_ESTUDIO', '.build/estudio'))
MASTERS = BASE/'masters'
MASTERS.mkdir(parents=True, exist_ok=True)
warnings.simplefilter('ignore', wavfile.WavFileWarning)

# Posição, quantidade de sala, filtro de graves, filtro de agudos, cauda em segundos.
DESK = {
 'piano': (-.13, .23, 51, 13700, .38), 'harp': (.35, .32, 96, 10200, .47),
 'wood': (.18, .2, 88, 11300, .15), 'chime': (-.31, .51, 532, 11900, .73),
 'flute': (-.1, .32, 180, 13100, .105), 'reed': (.09, .26, 124, 9800, .09),
 'oboe': (.05, .31, 140, 9400, .11), 'cello': (.18, .23, 59, 11450, .26),
 'violins': (-.18, .32, 142, 12500, .21), 'horn': (.18, .31, 80, 7900, .14),
 'trumpet': (-.29, .28, 150, 9540, .098),
 'bow': (-.26, .23, 138, 11200, .17), 'chop': (.27, .18, 67, 9900, .14),
 'pizz': (-.34, .25, 115, 11300, .17), 'pluck': (.28, .18, 58, 10800, .14),
 'bass': (0, .049, 36, 7400, .122), 'timp': (-.08, .21, 43, 10400, .26),
 'kick': (0, .061, 31, 9600, .15), 'roll': (.07, .21, 43, 11000, .18),
 'snare': (.02, .17, 121, 13900, .14), 'stick': (-.24, .23, 240, 13600, .07),
 'egg': (.43, .108, 1900, 15000, .06), 'ride': (-.46, .17, 1480, 15900, .09),
 'ring': (-.26, .25, 930, 14600, .2), 'crash': (.37, .33, 550, 15000, .43),
 'bongo': (-.32, .19, 172, 12000, .07), 'conga': (.24, .2, 85, 12200, .15)
}
SUSTAIN = {'violins','cello','horn','trumpet','oboe','reed','flute'}
DRUMS = set(list(DESK)[list(DESK).index('kick'):])
def pitch(name):
    if isinstance(name, (float, int)): return name
    root, mark, octave = re.fullmatch(r'([a-gA-G])([#b]?)([0-8])', name).groups()
    return 'C D EF G A B'.index(root.upper()) + {'':0, '#':1, 'b':-1}[mark] + 12*(int(octave)+1)

def eq(x, lo, hi):
    f = signal.butter(2, [lo,hi], 'bandpass', fs=R, output='sos')
    return signal.sosfilt(f, x, axis=0).astype('f')

def read_wav(path):
    data = path.read_bytes()
    if hashlib.sha1(b'blob %d\0'%len(data)+data).hexdigest()!=path.stem:
        raise ValueError('Tomada incorreta '+path.name)
    rate, take = wavfile.read(path)
    assert rate == R and take.shape[1]==2
    return take.astype('f') / (np.iinfo(take.dtype).max+1.)

@lru_cache(None)
def source(inst, idx):
    note, offset, _, sha = BANK[inst][idx]
    x = read_wav(BASE/'samples'/(sha+'.wav'))
    # Mantém o sopro e o atrito do arco imediatamente antes do ataque.
    before = .023 if inst in SUSTAIN else .009
    trim = max(0, round(R*(offset/1000-before)))
    offset = offset/1000 - trim/R
    cap = 5.15 if inst in SUSTAIN else 3.86
    x = eq(x[trim:trim+round(cap*R)], *DESK[inst][2:4])
    n = 75 if inst in SUSTAIN else 20
    x[:n] *= np.linspace(0,1,n)[:,None]
    return note, x, offset

@lru_cache(maxsize=380)
def tuned(inst, key, take):
    idx = take if inst in DRUMS else min(range(len(BANK[inst])), key=lambda i: abs(BANK[inst][i][0]-key))
    root, src, off = source(inst,idx)
    ratio = 2**((key-root)/12)
    # Reamostragem com antialias. A razão é precisa a menos de um centésimo de semitom.
    x = signal.resample_poly(src, 2048, round(2048*ratio), axis=0).astype('f')
    window = .14 if inst in SUSTAIN else .055
    n = int(R*window)
    early = x[:int(R*(1.05 if inst in SUSTAIN else .34))]
    pairs = np.mean(early**2,axis=1)
    rms = math.sqrt(np.max(ndimage.uniform_filter1d(pairs, min(n,len(pairs)), mode='constant')))
    peak = np.max(abs(early))
    x *= 1/max(rms, peak/(5.3 if inst in SUSTAIN else 7.3), .000001)
    # As cordas suaves entram um pouco antes para ligar duas notas.
    if inst in SUSTAIN:
        env = ndimage.uniform_filter1d(pairs, 1330)
        off = np.argmax(env>.205*rms*rms)/R
        off = min(.108, max(.012,off*.72))
    else: off /= ratio
    return x, float(off)

def space(send, decay, seed):
    t = np.arange(int(R*decay),dtype='f')/R
    rng = np.random.default_rng(seed)
    # Reflexões da madeira, depois um campo difuso em dois canais.
    ir = np.exp(-t*6.91/decay)*np.minimum(1,np.maximum(0,(t-.024)/.055))
    z = eq(rng.standard_normal(len(t)).astype('f')*ir, 235, 6700)
    z /= np.linalg.norm(z)*1.39
    for dt, power in [(.013,.28),(.022,.27),(.034,.31),(.051,-.21),(.073,.17),(.113,.11)]:
        z[round((dt+rng.uniform(-.003,.003))*R)] += power
    return signal.oaconvolve(send,z)

def fold(x, count):
    # Todo o rabo acústico do último compasso atravessa o primeiro.
    keep = x[:count].copy()
    for i in range(count,len(x),count):
        tail = x[i:i+count]
        keep[:len(tail)] += tail
    return keep

def meter(x, interval=.05):
    n = round(interval*R)
    return np.mean(x[:len(x)//n*n].reshape(-1, n*2)**2,axis=1)**.5

def finish(x, loop=True):
    count = len(x)
    extra = round(.63*R)
    left = x[-extra:] if loop else np.zeros_like(x[-extra:])
    # Compressão do bus com ataque curto, liberação suave e ganho igual nos dois lados.
    x = eq(np.concatenate([left,x]), 30, 18700)[extra:]
    rms = np.mean(x*x)**.5
    assert rms>0
    x *= .15/rms
    win = np.maximum(meter(x),.001)
    val = np.clip((.154/win)**.475,.53,1.34)
    val = ndimage.gaussian_filter1d(val,1.15,mode='wrap' if loop else 'nearest')
    at = (np.arange(len(val))+.5)*count/len(val)
    x *= np.interp(np.arange(count),at,val,period=count if loop else None)[:,None]
    x = .97*np.tanh(x*1.14)
    if not loop:
        x[-int(.38*R):] *= np.linspace(1,0,int(.38*R))[:,None]**1.3
    return x.astype('f')

class Session:
    def __init__(self, bars, bpm, beats=8, seed=704, hall=1.92, loop=True, length=None):
        self.bars, self.bpm, self.beats = bars, bpm, beats
        self.step = 30/bpm  # colcheia
        self.rng = np.random.default_rng(seed)
        self.count = round((length or bars*beats*self.step)*R)
        self.loop, self.decay = loop, hall
        self.dry = np.zeros((self.count,2),dtype='f')
        self.send = np.zeros(self.count,dtype='f')
        self.events = 0
        self.i = 0
        self.scale = 1.
        self.breathe = 1.
        self.pan = None
        self.stats = {}
    def put(self, start, audio, pan, wet):
        amps = np.sqrt([1-pan, 1+pan]).astype('f')
        stereo = audio * amps[None,:]
        if self.loop: start %= self.count
        elif start<0:
            stereo=stereo[-start:]
            start=0
        while len(stereo) and start < self.count:
            n = min(len(stereo),self.count-start)
            self.dry[start:start+n] += stereo[:n]
            if wet: self.send[start:start+n] += wet*.5*(stereo[:n,0]+stereo[:n,1])
            if not self.loop: break
            start, stereo = 0,stereo[n:]
    def note(self, inst, t, key, d, amp, pan=None, rr=0, bend=0, slow=0., dry=1):
        if amp <= 0: return
        key = pitch(key)
        pan0, wet, _, _, tail = DESK[inst]
        # Distribua os instrumentos entre as duas laterais do palco.
        p = np.clip((pan0 if pan is None else pan)+self.rng.uniform(-.04,.04),-.9,.9)
        x, off = tuned(inst,key,rr)
        sec = self.step*d
        event = (self.i*self.beats+t)*self.step+.018
        deliberate = inst in SUSTAIN
        jitter = self.rng.uniform(-1,1) * (.009 if deliberate else .0055) * self.breathe
        dur = min(len(x),round((sec+off+tail)*R))
        fade = max(.007,min(tail, (dur/R-off)*.56))
        # Leves variações contínuas evitam artefatos de repetição de amostras curtas.
        step = 1+self.rng.uniform(-1,1)*(.011 if inst in DRUMS else .00132)
        dur = min(dur,int((len(x)-2)/max(1,step)))
        u = np.arange(dur,dtype='f')
        indices = u*step
        if bend:
            indices += .082*R*(2**(bend/12)-1)*(1-np.exp(-u/(.082*R)))
        ix = np.minimum(indices.astype(np.int32),len(x)-2)
        frac = (indices-ix)[:,None].astype('f')
        a = x[ix]*(1-frac)+x[ix+1]*frac
        env = np.clip((dur-u)/(fade*R),0,1)
        env *= env*(3-2*env)
        if deliberate:
            body = np.clip((u/R-off)/max(.08,sec),0,1)
            env *= .886+.15*np.sin(math.pi*body)+slow*(body-.5)
            if sec < .35: env *= 1.08
        elif inst=='bass': env *= np.exp(-u/(R*1.03))
        if slow>1: env *= np.minimum(1,u/(R*(slow-1)))
        a *= (env*(amp*self.rng.uniform(.944,1.052)*self.scale))[:,None]
        self.put(round((event-off+jitter)*R),a,p,wet*dry)
        self.events += 1
        self.stats[inst] = self.stats.get(inst,0.)+float(np.sum(a*a))
    def drum(self, inst, t, amp, rr=None, shift=0, d=1.8, pan=None):
        if rr is None: rr = int(self.rng.integers(len(BANK[inst])))
        self.note(inst,t,60+shift,d,amp,pan=pan,rr=rr)
    def chord(self, inst, t, ns, d, amp, roll=.0, pan=0, **kw):
        for j,n in enumerate(ns):
            self.note(inst,t+roll*j,n,max(.1,d-roll*j),amp*(.87 if j else 1),pan=pan+.075*(j-1),**kw)
    def phrase(self, inst, pattern, amp, shift=0, gate=.94, pan=None, offset=0, double=None):
        t=0.
        for token in pattern.split():
            mark,_,length = token.partition(':')
            d=float(length or '1')
            if mark!='-':
                accent=1.16 if '!' in mark else .81 if '~' in mark else 1
                n=pitch(mark.strip('!~'))+shift
                vol=amp*accent*min(1,.57+.46*d)*(.92 if t%2 else 1)
                self.note(inst,t+offset,n,d*gate,vol,pan=pan)
                if double:
                    alt,delta,weight=double
                    self.note(alt,t+offset+.024,n+delta,d*gate,vol*weight)
            t+=d
        assert abs(t-self.beats)<.0001,(self.i,pattern,t)
    def render(self, name):
        for side in [0,1]:
            # Mesmo salão, difusão independente à esquerda e à direita.
            a=space(self.send,self.decay,175+side)
            self.dry[:,side]+=fold(a,self.count) if self.loop else a[:self.count]
        final=finish(self.dry,self.loop)
        wavfile.write(MASTERS/(name+'.wav'),R,final)
        ratios=' '.join(f'{k} {round(100*v/sum(self.stats.values()))}%' for k,v in sorted(self.stats.items(),key=lambda p:-p[1])[:8])
        print(name, self.events,round(self.count/R,3),'s',ratios,flush=True)
        return final
