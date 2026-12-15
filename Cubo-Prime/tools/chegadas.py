"""Gera locuções sem música e tempos das recepções. Use o modelo público Kokoro v1 ONNX."""
import sys, json
from scipy.io import wavfile
import numpy as np
from pathlib import Path

folder = Path(sys.argv[1])
dest=Path(sys.argv[2]) if len(sys.argv)>2 else folder
dest.mkdir(parents=True,exist_ok=True)
koko=None
def synth():
    from kokoro_onnx import Kokoro
    import onnxruntime as ort
    voice = {k:np.fromfile(folder / (k+'.bin'),np.float32).reshape(-1,1,256) for k in ['pf_dora','pm_santa']}
    np.savez(folder/'voices.npz',**voice)
    options=ort.SessionOptions()
    options.intra_op_num_threads=3
    options.inter_op_num_threads=1
    session=ort.InferenceSession(folder/'kokoro.onnx',options)
    return Kokoro.from_session(session,str(folder/'voices.npz'))

script=json.loads(Path('tools/chegadas.json').read_text())
sample_rate=24000
for i,city in enumerate(script):
    city['cues']=[]
    start=2.68
    recordings=[]
    for k,line in enumerate(city.pop('lines')):
        file=folder/f'host-{i}-{k}.npy'
        if file.exists():
            signal=np.load(file)
        else:
            if not koko:koko=synth()
            spoken=line.replace('Nix','Níks')
            a,f=koko.create(spoken,voice=['pf_dora','pm_santa','pf_dora'][i],speed=[1.01,.986,.991][i],lang='pt-br',sentence_pause=.24)
            assert f==sample_rate
            signal=a.astype(float)
            np.save(file,signal)
        # Cada personagem mantém seu registro e o tempo de cada fala.
        sig=np.interp(np.arange(0,len(signal),[.971,.97,1.049][i]),np.arange(len(signal)),signal)
        sig=np.tanh(sig*.155/np.sqrt(np.mean(sig*sig)))
        end=start+len(sig)/sample_rate
        print(city['host'],round(start,2),round(end-start,2),line,flush=True)
        city['cues'].append(dict(line=line,at=round(start,3),end=round(end,3)))
        recordings.append((start,sig))
        start=end+.453
    city['duration']=round(start+.93,3)
    speech=np.zeros(round(sample_rate*city['duration']))
    for t,y in recordings:
        a=round(t*sample_rate)
        speech[a:a+len(y)]+=y
    wavfile.write(dest/(['dalia','anselmo','estela'][i]+'.wav'),sample_rate,speech.astype('f'))
Path('client/arrivals.json').write_text(json.dumps(script,ensure_ascii=False,indent=1)+'\n')
