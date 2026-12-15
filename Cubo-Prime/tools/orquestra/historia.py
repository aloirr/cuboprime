"""Temas de recompensa, desfecho, vitória, derrota e cenas narradas."""
from pathlib import Path
import json
import numpy as np
from scipy import signal
from scipy.io import wavfile
from estudio import Session, R, MASTERS, HERE, pitch, eq
from ilhas import VOICES, lines, write_line, low, choir, spark, arpeggio, crest

def stars():
    # Rotas. Uma caixa de música no convés, acompanhada por uma valsa lenta.
    chords='D6 F#m G Gm6 D/F Em G/A A Bm7 F#m G D/A Em D/F G6 A'.split()
    song=lines("""
      a4 d5:2 b4 a4 f#4 | e4:2 f#4 a4:3 | b4:3 a4 g4 d4 | e4:2 g4 bb4:2 d5 |
      a4:3 f#4 e4 d4 | g4:2 e4 b3:2 e4 | d4 g4 a4 b4:2 d5 | c#5:4 - a4 |
      d5:2 f#5 a5:2 f#5 | e5:3 c#5 a4:2 | b4 d5 b4 g4:2 a4 | f#4:4 - a4 |
      g4 b4 g4 e4:2 b3 | d4:2 a4 f#4:2 e4 | d4 e4 g4 b4:2 d5 | c#5:2 b4 a4:3
    """)
    s=Session(16,72,6,seed=617,hall=2.49)
    for i,ch in enumerate(chords):
        s.i=i
        c=VOICES[ch]
        write_line(s,song,'harp' if i<8 else 'piano',.726,gate=1.85,double=('wood',0,.234))
        low(s,c,.192)
        if i>=6 and i<14:choir(s,c,.118)
        s.note('piano',0,c[0],3.8,.356)
        for j in (2,4):s.chord('piano',j,c[2:5],1.67,.175,.071,-.22)
        if i%2==0:spark(s,.01,pitch(song[i].split()[0].split(':')[0])+12,.073)
        if i>=8:s.note('flute',2,c[4]+12,3.16,.2,pan=.31)
    s.render('conves')

def dawn():
    # Os sete finais. O tema antes suspenso na dominante enfim termina em ré maior.
    harmony='G6 D/F Em A D D7 G Gm6 D/A A/C Bm A G D/F Em A7 D A/C Bm7 G D/F Em G/A A G D/F Em F#m G A D D6'.split()
    tune=lines("""
      b4:2 a4 g4 d5:2 b4:2 | f#4:3 e4 d4:2 e4 f#4 | b4:2 g4:2 e4:3 d4 | e4:4 - e4 f#4 g4 |
      a4:3 d5 f#5:2 a5:2 | c6:3 a5 f#5:2 e5 d5 | !b4:2 d5 b4 g4:3 d4 | e4:2 g4 bb4 d5:4 |
      f#4:2 a4 d5 a4:3 e4 | e4:2 a4 b4 c#5:2 e5:2 | d5:3 f#5 a5:3 f#5 | e5:5 c#5 b4 a4 |
      b4:2 d5:2 g5:2 f#5 e5 | d5:2 e5:2 a4:2 d5:2 | b4:4 g4:2 e4:2 | g4:3 e4 c#4:3 a3 |
      d5:2 a4 b4 f#5:2 e5:2 | c#5:3 b4 a4:3 e4 | f#4:2 b4 d5 a5:3 f#5 | g5:4 d5:2 b4:2 |
      a4:2 d5 e5 f#5:3 a5 | g5:2 f#5 e5 b4:3 g4 | a4:2 b4:2 d5:2 e5:2 | c#5:4 a4:2 -:2 |
      d5:3 b4 g4:2 a4 b4 | a4:4 f#4:2 d4:2 | e4:2 g4 b4 e5:3 d5 | c#5:4 a4:3 e4 |
      b4:3 d5 g5:2 a5 b5 | a5:3 e5 c#5:2 a4 b4 | d5:5 - e5 f#5 | d5:6 -:2
    """)
    s=Session(32,84,seed=140,hall=2.71)
    for i,ch in enumerate(harmony):
        s.i=i
        c=VOICES[ch]
        j=i//8
        lead=['piano','reed','violins','piano'][j]
        secondary=[('harp',0,.226),('piano',0,.46),('flute',0,.524),None][j]
        write_line(s,tune,lead,[.86,.552,.59,.84][j],gate=1.24 if lead=='piano' else .976,double=secondary)
        low(s,c,.165 if i<4 or i>=28 else .227)
        if i>3 and i<30:choir(s,c,.155 if i<22 else .111)
        if i>=8 and i<24:
            arpeggio(s,c,'harp',[1,2,4,5,9,10,11,10],.302,hold=2.7)
            s.note('piano',0,c[0],6,.393)
            s.chord('piano',4.14,c[3:6],3.07,.227,.04)
            s.note('horn',0,c[2]+12,6.73,.161,slow=.61)
            if i>=16:
                s.drum('kick',0,.371,rr=1,d=3.44)
                s.drum('ride',3,.098,rr=0,d=3.88)
                s.drum('roll',4,.25,rr=1,d=2.23)
        else:
            arpeggio(s,c,'piano',[0,1,2,3,4,5,4,3],.322,hold=4.32)
            if i%2==0:s.note('harp',3,c[5]+12,3,.194)
        if i in [6,16,22]:crest(s,.141)
        if i in [0,16,24,30]:spark(s,0,86,.112)
        if i==31:s.chord('harp',2.08,[50,57,62,66,69,76,78,86],4,.206,.32)
    s.render('amanha')

def short():
    # A resposta do trio coincide com o cumprimento do vídeo de 4,29 s.
    s=Session(3,144,loop=False,length=5.47,hall=1.94)
    tune=lines('d5 f#5 a5:1.5 b5:0.5 a5 f#5 e5 d5 | g5:2 b5:2 a5:2 e5 c#5 | d6:6 -:2')
    for i,ch in enumerate(['D','G/A','D6']):
        s.i=i
        c=VOICES[ch]
        write_line(s,tune,'trumpet',.52,shift=-12,double=('violins',12,.914))
        write_line(s,tune,'flute',.52,gate=.94)
        choir(s,c,.214,True)
        s.chord('piano',0,c[:4],6,.383,.041)
        if i!=1:crest(s,.192)
        if i!=2:
            s.drum('roll',0,.526)
            s.drum('roll',4,.46)
            for j in range(8):s.drum('snare',j,.321 if j%2==0 else .136,rr=j%2)
        else:
            spark(s,0,86,.246)
            s.chord('harp',.16,[50,57,62,66,69,74,78,81,86],5.76,.463,.243)
    s.render('triunfo')
    s=Session(2,92,loop=False,length=5.37,hall=2.4)
    motif=lines('d5:2 a4 f4 e4:3 c4 | d4:5 -:3')
    for i,ch in enumerate(['Bb','Dm']):
        s.i=i
        c=VOICES[ch]
        write_line(s,motif,'piano',.763,double=('cello',-12,.523))
        s.chord('harp',0,c[:4],4.93,.341,.167)
        choir(s,c,.129)
    s.render('queda')
    # O quebra-cabeça toca as três notas com a mesma amostra de marimba e o mesmo ganho.
    s=Session(3,120,loop=False,length=6,hall=1.27)
    for i,k in enumerate([72,76,79]):
        s.i=i
        s.note('wood',.043,k,4.6,.739)
        s.note('harp',.043,k,4.31,.414)
        s.note('chime',.048,k+12,2.024,.091)
    s.render('sinos')

def prologue():
    order='D A/C Bm G G6 Em G/A A Dm Eb Gm A7 D/F G A Bm G D/F Em G/A D G D/A D6'.split()
    line=lines("""
      d5:2 a4 b4 f#5:2 e5:2 | c#5:4 -:2 e4 f#4 | b4:3 a4 f#4:2 e4 d4 | g4:4 b4:2 a4 g4 |
      d5:4 e5:2 g5:2 | b4:3 g4 e4:4 | a4:2 d5 e5 g5:2 d5:2 | c#5:5 -:3 |
      d4:3 a3 d4:2 f4 e4 | eb4:4 bb3:3 g3 | g4:2 d4 bb3 g3:4 | a3:3 c#4 e4:3 - |
      f#4:4 - a4 b4 d5 | g5:4 d5:2 b4:2 | a4:2 c#5 e5 a5:2 e5:2 | f#5:4 d5:2 b4:2 |
      g4:3 b4 d5:2 g5:2 | f#5:4 a4:2 d5:2 | e5:3 b4 g4:3 e4 | b4:2 d5:2 e5:2 g5:2 |
      f#5:3 e5 d5:3 f#4 | g4:3 b4 d5:2 b4:2 | a4:3 d5 e5:2 f#5 e5 | d5:5 -:3
    """)
    s=Session(24,110,seed=100,hall=2.4,loop=False,length=52.348)
    for i,ch in enumerate(order):
        s.i=i
        c=VOICES[ch]
        mood=i//4
        part=['piano','flute','horn','harp','reed','violins'][mood]
        write_line(s,line,part,.61 if mood==0 else .481,gate=1.07)
        low(s,c,.24)
        choir(s,c,.185 if mood!=2 else .102,True)
        if mood==2:
            s.drum('roll',0,.61,d=2.62)
            for j in [0,3,6]:s.note('chop',j,c[2],1.36,.324)
            s.note('timp',4,c[0]+12,3.94,.414)
        elif i<23:
            arpeggio(s,c,'harp',[1,3,4,5,10,5,3,4],.264)
            if i in (0,4,5,6,13,16,20):spark(s,0,c[2]+24,.142)
        if i in (8,16,20):crest(s,.168)
    s.render('prologo')

def narrative(directory):
    # A fala fica no centro com o acompanhamento em estéreo 12 a 16 dB abaixo.
    for label,bed,suffix in [('lenda','prologo','narrador'),('dalia','aurelia','dalia'),('anselmo','coral','anselmo'),('estela','celestia','estela')]:
        sr,voice=wavfile.read(Path(directory)/(suffix+'.wav'))
        music=wavfile.read(MASTERS/(bed+'.wav'))[1]
        speech=signal.resample_poly(voice.astype('f'),R,sr)
        speech*=.144/np.sqrt(np.mean(speech**2))
        n=len(speech)
        # Antecipação da redução evita mascarar a primeira consoante da frase.
        t=np.arange(n)/R
        vol=signal.fftconvolve(abs(speech),np.ones(13441,dtype='f')/13441,mode='same')
        envelope=np.clip(1.-vol*9.4,.28,1.)*np.clip((n-np.arange(n))/(R*1.32),0,1)**1.18
        envelope*=np.minimum(1,t/.056)
        pad=eq(music[:n],52,14200)
        if len(pad)<n:pad=np.pad(pad,((0,n-len(pad)),(0,0)))
        pad*=.088/np.sqrt(np.mean(pad**2))
        y=np.tanh(speech[:,None]*1.129+pad*envelope[:,None])
        wavfile.write(MASTERS/(label+'.wav'),R,y.astype('f'))
        print(label,round(n/R,3),'s',flush=True)
