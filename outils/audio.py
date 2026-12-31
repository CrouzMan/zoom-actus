"""Fabrique le résumé audio de l'édition avec Chatterbox (Resemble AI, licence MIT), sans clé ni service payant.
Voix « Hélène » : outils/voix.wav, extrait du corpus CML-TTS (licence CC BY 4.0, https://openslr.org/146/), version nettoyée publiée par Kyutai.
Usage : audio.py id                      affiche l'empreinte du texte (sert de clé de cache)
        audio.py lire I N DOSSIER        lit un paragraphe sur N à partir du I-ième (plusieurs machines se partagent le texte)
        audio.py assembler DOSSIER SITE  réunit les morceaux : audio.mp3 et audio.json (début de chaque paragraphe, en secondes)"""
import difflib,hashlib,json,os,re,sys,unicodedata
O=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,O)
import edition
VOIX="helene-1";EXPRESSION=.7;GUIDE=.5;PAUSE=.5;PRISES=3;TEXTES=getattr(edition,"AUDIO",[])
ID=hashlib.sha1(json.dumps([VOIX,EXPRESSION,GUIDE,PAUSE,TEXTES]).encode()).hexdigest()[:10]
def oral(t):
    """Petites corrections pour que la voix prononce bien, sans toucher au texte affiché."""
    t=re.sub(r"\b(vingt|trente|quarante|cinquante|soixante) et (une?|onze)\b",r"\1-et-\2",t)
    return re.sub(r"\bkilomètres[ -]heure\b","kilomètres à l'heure",t)
def mots(t):
    from num2words import num2words
    t=re.sub(r"\d+",lambda m:num2words(int(m[0]),lang="fr"),t.lower().replace("km/h"," kilomètres à l'heure ").replace("%"," pour cent "))
    return re.sub(r"[^a-z]+","",unicodedata.normalize("NFD",t).encode("ascii","ignore").decode())
def lire(i,n,d):
    import numpy as np,soundfile as sf,torch,librosa
    from chatterbox.mtl_tts import ChatterboxMultilingualTTS
    from faster_whisper import WhisperModel
    M=ChatterboxMultilingualTTS.from_pretrained(device="cpu");M.prepare_conditionals(os.path.join(O,"voix.wav"),exaggeration=EXPRESSION)
    W=WhisperModel("small",compute_type="int8");sr=M.sr;os.makedirs(d,exist_ok=True)
    for k in range(i,len(TEXTES),n):
        x=oral(TEXTES[k]);prises=[]
        for p in range(PRISES):
            torch.manual_seed(100*k+p);w=M.generate(x,language_id="fr",exaggeration=EXPRESSION,cfg_weight=GUIDE).squeeze().numpy()
            fort=np.flatnonzero(abs(w)>.01)
            if not len(fort): continue
            w=w[max(0,fort[0]-sr//20):fort[-1]+sr//8]  # silences inutiles au bord
            # Relecture : une prise mal comprise, trop lente ou trop rapide est refaite
            s,_=W.transcribe(librosa.resample(w,orig_sr=sr,target_sr=16000),language="fr",beam_size=1)
            note=difflib.SequenceMatcher(None,mots(x),mots(" ".join(y.text for y in s)),autojunk=False).ratio();v=len(x)*sr/len(w)
            if not 9<v<22: note-=.2
            print(f"Paragraphe {k+1}, prise {p+1} : {note:.2f}, {len(w)/sr:.0f} s",flush=True);prises.append((note,p,w))
            if note>=.94: break
        note,_,w=max(prises,key=lambda y:y[0])
        if note<.75: sys.exit(f"Paragraphe {k+1} illisible")
        sf.write(os.path.join(d,f"{k:02d}.wav"),w,sr)
def assembler(d,site):
    import numpy as np,soundfile as sf
    morceaux=[];debuts=[];n=0
    for k in range(len(TEXTES)):
        w,sr=sf.read(os.path.join(d,f"{k:02d}.wav"),dtype="float32")
        w=w*min(.08/max(1e-6,float(np.sqrt((w[abs(w)>.02]**2).mean()))),.89/max(1e-6,abs(w).max()))  # même volume partout
        debuts.append(round(n/sr,2));w=np.concatenate([w,np.zeros(int(PAUSE*sr),w.dtype)]);morceaux.append(w);n+=len(w)
    s=np.concatenate(morceaux);s=s/max(1e-6,abs(s).max())*.89
    os.makedirs(site,exist_ok=True);f=os.path.join(site,"audio.mp3");sf.write(f,s,sr,format="MP3",bitrate_mode="CONSTANT",compression_level=.5)
    json.dump(dict(id=ID,duree=round(n/sr,1),debuts=debuts),open(os.path.join(site,"audio.json"),"w"))
    print(f"Audio {ID} : {n/sr:.0f} s, {os.path.getsize(f)//1024} Ko")
if __name__=="__main__":
    a=sys.argv[1:]
    if a==["id"]: print(ID)
    elif a[0]=="lire": lire(int(a[1]),int(a[2]),a[3])
    elif a[0]=="assembler": assembler(a[1],a[2])
