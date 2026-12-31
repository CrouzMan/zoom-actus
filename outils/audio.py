"""Fabrique le résumé audio de l'édition : une voix de synthèse libre (Supertonic 3), sans clé ni service payant.
Usage : audio.py id              affiche l'empreinte du texte (sert de clé de cache)
        audio.py DOSSIER         écrit audio.mp3 et audio.json (début de chaque paragraphe, en secondes)"""
import hashlib,json,os,sys
O=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,O)
import edition
VOIX="F5";VITESSE=1.05;PAUSE=.5;TEXTES=getattr(edition,"AUDIO",[])
ID=hashlib.sha1(json.dumps([VOIX,VITESSE,PAUSE,TEXTES]).encode()).hexdigest()[:10]
def fabrique(d):
    import numpy as np,soundfile as sf
    from supertonic import TTS
    T=TTS();v=T.get_voice_style(VOIX);sr=T.sample_rate;morceaux=[];debuts=[];n=0
    for x in TEXTES:
        w,_=T.synthesize(x,v,total_steps=12,speed=VITESSE,lang="fr");w=np.asarray(w).squeeze()
        fort=np.flatnonzero(abs(w)>.01);w=w[max(0,fort[0]-sr//20):fort[-1]+sr//8]  # silences inutiles au bord
        debuts.append(round(n/sr,2));w=np.concatenate([w,np.zeros(int(PAUSE*sr),w.dtype)]);morceaux.append(w);n+=len(w)
    s=np.concatenate(morceaux);s=s/max(1e-6,abs(s).max())*.89
    os.makedirs(d,exist_ok=True);sf.write(os.path.join(d,"audio.mp3"),s,sr,format="MP3",bitrate_mode="CONSTANT",compression_level=.75)
    json.dump(dict(id=ID,duree=round(n/sr,1),debuts=debuts),open(os.path.join(d,"audio.json"),"w"))
    print(f"Audio {ID} : {n/sr:.0f} s, {os.path.getsize(os.path.join(d,'audio.mp3'))//1024} Ko")
if __name__=="__main__":
    if sys.argv[1:]==["id"]: print(ID)
    elif TEXTES: fabrique(sys.argv[1])
