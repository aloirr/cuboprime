"""Prepara a locução sem acompanhamento a partir de uma tomada WAV por fala."""
from pathlib import Path
import sys, json
import numpy as np
from scipy.io import wavfile
from scipy import signal

folder = Path(sys.argv[1])
rate = 22050
script = json.loads(Path('tools/prologo.json').read_text())
cues, voices = [], []
at = 1.84
for i,(scene, caption, *other) in enumerate(script):
    f, wav = wavfile.read(folder / f'{i:02}.wav')
    assert f == rate
    sig = wav.astype(float) / 32768
    audible = np.flatnonzero(abs(sig) > .006)
    sig = sig[max(0,audible[0]-1300):audible[-1]+2700]
    sig = signal.sosfilt(signal.butter(2,72,btype='highpass',fs=f,output='sos'), sig)
    sig = np.tanh(sig * .165 / np.sqrt(np.mean(sig**2)))
    end = at + len(sig)/rate
    cues.append({'shot':scene,'line':caption,'at':round(at,3),'end':round(end,3)})
    voices.append((at,sig))
    at = end + [.42,.95,.34,1.06,.9,.32,1.04,.45,.51,.48,.42,.98,1.45][i]
Path('client/timing.json').write_text(json.dumps({'duration':round(at,3),'cues':cues},ensure_ascii=False,indent=1)+'\n')
speech=np.zeros(round(at*rate))
for start,v in voices:
    a=int(start*rate)
    speech[a:a+len(v)]=v
dest=Path(sys.argv[2]) if len(sys.argv)>2 else folder
dest.mkdir(parents=True,exist_ok=True)
wavfile.write(dest/'narrador.wav',rate,speech.astype('f'))
