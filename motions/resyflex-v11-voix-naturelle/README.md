# Motion ResyFlex v11 : voix naturelle, avatar réanimé, montage retravaillé

Même film que la v10 (`../resyflex-v10-presentation-animee/`) : le Responsable Qualité présente ResyFlex, d'abord aux voyageurs puis aux propriétaires. Mêmes écrans, même musique.

Ce qui change :
- **une vraie voix** à la place de la voix de synthèse robotique (Piper) ;
- **l'avatar a été réanimé** sur cette voix : les lèvres suivent la nouvelle voix ;
- **un détourage net en 1080p** : plus de liseré vert, plus de bords en escalier ;
- **une passe de design** sur les moments faibles de la v10.

88 s, 30 i/s, deux formats :
- **vertical 9:16** (1080×1920) : [`ResyFlex_Presentation_v11_9x16.mp4`](ResyFlex_Presentation_v11_9x16.mp4)
- **horizontal 16:9** (1920×1080) : [`ResyFlex_Presentation_v11_16x9.mp4`](ResyFlex_Presentation_v11_16x9.mp4)

## Ce qui change par rapport à la v10

### 1. Voix off naturelle
- **Modèle** : Kyutai TTS 1.6B, un modèle ouvert. Il tourne sur un simple processeur, sans compte et sans service payant.
- **Voix** : une voix masculine française, chaleureuse, avec une intonation vivante. Elle monte vraiment sur les questions (« Vous êtes voyageur ? »).
- **Choix de la voix** : 19 voix candidates ont été écoutées par la machine, avec trois mesures (tableau plus bas) :
  - les mots compris par Whisper, pour la diction ;
  - la mélodie de la voix (variation de hauteur), pour le côté vivant ou monotone ;
  - la qualité perçue (DNSMOS).
- **Fabrication** :
  - chaque ligne du texte est générée en 3 prises ;
  - chaque prise est découpée en phrases ;
  - pour chaque phrase, la machine garde la meilleure prise : texte complet, place disponible, montée de voix sur les questions.

### 2. Avatar réanimé sur la nouvelle voix
- Les 13 plans ont été regénérés avec Wan 2.2 S2V, comme en v10, mais sur les extraits de la nouvelle voix.
- L'image de départ du plan 9 (téléphone) a été réparée : l'épaule gauche manquait et le modèle inventait des éclaboussures vertes. Script : `outils/repare_depart09.py`, image : `kit/plan_09.png`.
- Plus besoin de réparer la vidéo du plan 9 image par image.

### 3. Détourage en 1080p
Script : `outils/key_clips.py`.
- Chaque image est agrandie de 720p à 1080p (Lanczos) avant le détourage : le navigateur n'agrandit plus une image déjà floue.
- Le contour suit la luminance de l'image (filtre guidé), pas les blocs de couleur de la compression.
- Les couleurs du bord sont reprises de l'intérieur de l'avatar : plus de liseré vert ni de halo.
- Les reflets verts sont retirés partout, et l'image est légèrement accentuée.
- Au montage, une ombre douce détache l'avatar du décor (`src/clips.tsx`).

### 4. Passe de design
- **Changements de partie** : un volet orange balaie tout l'écran, avec un titre géant (« ESPACE VOYAGEURS », puis « ESPACE PROPRIÉTAIRES »), et s'ouvre sur la suite. En v10, la course vers les propriétaires laissait voir un bloc orange sur un demi-avatar.
- **Écrans plus grands en 9:16** : échelle 1 au lieu de 0,92.
- **Valeurs** (« Liberté, Confort, Sérénité ») :
  - plus grandes ;
  - en 16:9, elles encadrent l'avatar au lieu de cacher son polo.
- **Adresse du site** : « resy-flex.com » se tape lettre par lettre dans une barre de navigateur, au moment où la voix la dit, puis la touche « aller » est pressée. En v10, l'écran « Rendez-vous sur » restait presque vide.
- **Gros plan en 9:16** : légèrement descendu, pour que les sous-titres ne mordent plus sur les cheveux.
- **Pastille « Bienvenue chez vous ! »** : en v10, elle sortait à moitié de l'écran en 9:16 ; elle est maintenant centrée sous la carte.
- **Panneaux** : un panneau de l'étape précédente (carte de la Côte d'Ivoire) ne réapparaît plus à l'ouverture du volet.
- **Son** : chaque volet a son souffle et son impact, et la frappe de l'adresse fait entendre de petits clics de clavier puis la validation.

## Comment la voix est calée sur le film
La nouvelle voix ne parle pas au même rythme que l'ancienne. Plutôt que de refaire toutes les animations, le montage les recale :
1. **Chaque phrase garde son début d'origine** (`voix/phrases.json` de la v9).
   - Une phrase trop longue pour sa place voit d'abord ses pauses internes raccourcies.
   - Si elle est encore trop longue, elle est légèrement accélérée (au plus 14 %, hauteur de voix conservée), ou avancée de quelques dixièmes dans le silence qui précède.
   - Une phrase nettement plus courte que l'ancienne est un peu ralentie (7 % au plus), pour rester posée.
   - Aucune coupe entre deux plans animés ne tombe dans une phrase.
2. **Recalage mot par mot** : `outils/recale.py` aligne les mots du texte sur la transcription Whisper de la voix montée et produit deux fichiers :
   - `src/captions.json` : les sous-titres ;
   - `src/warp.json` : pour chaque mot, son temps dans la nouvelle voix et son temps dans l'ancienne.
3. **Animations et effets suivent les mots** :
   - le film lit `src/warp.json` : chaque animation (carte Mobile Money, QR Code, SMS, badge…) se déclenche sur son mot ;
   - `outils/build_audio.py` recale de la même façon les 130 effets sonores.

## Tests des voix
Phrase test :
> Bonjour ! Je suis le Responsable Qualité de ResyFlex. Vous êtes voyageur ? Vous réglez un acompte de trente pour cent, par Mobile Money, et votre séjour commence en toute sérénité.

Colonnes :
- **erreurs** : mots mal compris par Whisper (3,4 % = 1 mot sur 29, souvent « acompte » entendu « un compte ») ;
- **hauteur** : hauteur médiane de la voix ;
- **variation** : variation de hauteur, en demi-tons (plus c'est haut, plus la voix est vivante) ;
- **question** : montée de la voix sur « voyageur ? », en demi-tons ;
- **DNSMOS** : qualité perçue, sur 5.

| Voix (Kyutai TTS 1.6B) | erreurs | hauteur | variation | question | DNSMOS |
|---|---|---|---|---|---|
| **cml-tts/fr 928_486 (retenue)** | **3,4 %** | **136 Hz** | **3,9** | **+12,9** | **3,49** |
| unmute fabieng | 3,4 % | 139 Hz | 3,7 | +1,3 | 3,51 |
| cml-tts/fr 9834_9697 | 6,9 % | 98 Hz | 3,5 | +12,7 | 3,45 |
| cml-tts/fr 2216_1745 | 6,9 % | 150 Hz | 4,2 | +9,8 | 3,56 |
| cml-tts/fr 4482_3103 | 6,9 % | 148 Hz | 4,2 | +15,0 | 3,40 |
| cml-tts/fr 2114_1656 | 6,9 % | 150 Hz | 4,5 | +2,4 | 3,49 |
| cml-tts/fr 2223_1745 | 6,9 % | 113 Hz | 3,2 | +6,9 | 3,45 |
| cml-tts/fr 1770_1028 | 3,4 % | 140 Hz | 3,1 | +4,0 | 3,49 |
| cml-tts/fr 296_1028 | 3,4 % | 144 Hz | 3,0 | +3,3 | 3,38 |
| cml-tts/fr 4724_3731 | 3,4 % | 147 Hz | 2,7 | +1,4 | 3,49 |
| cml-tts/fr 4937_3731 | 6,9 % | 118 Hz | 2,2 | +2,6 | 3,49 |
| cml-tts/fr 5790_4893 | 3,4 % | 114 Hz | 1,4 | +1,6 | 3,57 |
| Pocket TTS, voix du catalogue (jean, michael, javert…) | 6,9 % | 97–117 Hz | 1,4–2,9 | – | 3,39–3,62 |
| *Ancienne voix Piper (v9, v10)* | – | – | – | – | *3,16* |

Les voix sous licence non commerciale (expresso, ears) ont été écartées d'office.

Le montage final (`voix/choix.json`) : les 22 phrases sont toutes comprises par Whisper, sans mot faux. Les seules différences sont des homophones (« un acompte » / « un à compte ») et la façon d'écrire « resy-flex point com ».

## Fichiers
| Fichier | Rôle |
|---|---|
| `voix/lignes.json` | texte envoyé au modèle de voix (« Résiflex » pour la prononciation, pauses de la fin) |
| `voix/voix_off.flac` | voix montée, 48 kHz, −17,8 LUFS |
| `voix/phrases.json` | début et fin de chaque phrase dans le film |
| `voix/choix.json` | prise retenue pour chaque phrase, accélération, transcription de contrôle |
| `voix/mots_whisper.json` | mots horodatés de la voix montée |
| `outils/kyutai_lignes.py` | génère les prises de chaque ligne (en lot) |
| `outils/monte_voix.py` | découpe, note, choisit et pose les phrases ; égalisation, compression, niveau |
| `outils/recale.py` | sous-titres + recalage des animations (`warp.json`) |
| `outils/build_audio.py` | bande son de la v9, effets recalés sur la nouvelle voix, volets des chapitres, frappe de l'adresse |
| `outils/score_wer.py`, `dnsmos.py`, `question_rise.py` | tests des voix |
| `outils/repare_depart09.py` | réparation de l'image de départ du plan 9 |
| `outils/key_clips.py` | détourage 1080p |
| `plans_ia/` | vidéos brutes de Wan 2.2 S2V (720×1280) ; `wan_13x.mp4` = plan 13 prolongé jusqu'à la fin |
| `src/` | le film (Remotion) : `Film.tsx` (montage, volets, adresse), `warp.json` (recalage), `captions.json`, `clips.json` |
| `public/clips/` | plans détourés (WebM VP9 avec transparence, 1080×1920) |

## Refaire / modifier
```
npm install
# voix (Python 3.10+, paquets moshi, sphn, torch ; faster-whisper et librosa pour les contrôles)
python outils/kyutai_lignes.py cml-tts/fr/928_486_000075-0001_enhanced.wav prises voix/lignes.json 3
python3 outils/monte_voix.py prises ../resyflex-v9-presentation/voix/phrases.json ../resyflex-v9-presentation/voix/script.txt voix
python3 outils/recale.py voix ../resyflex-v9-presentation/voix/script.txt ../resyflex-v10-presentation-animee/src/captions.json src
# bande son
npm run sounds
python3 outils/build_audio.py voix/voix_off.flac ../resyflex-v9-presentation/audio/mixkit public/audio/mix.wav src/warp.json
# plans animés (gratuit, file d'attente souvent d'une heure ou plus)
cp -r ../resyflex-v10-presentation-animee/kit_flow kit_depart && cp kit/plan_09.png kit_depart/   # images de départ de la v10, plan 9 réparé
python3 outils/decoupe_voix.py voix/voix_off.flac outils/segments.json voix_plans
python3 outils/generer_plans.py kit_depart voix_plans plans_ia
python3 outils/key_clips.py plans_ia outils/segments.json ../resyflex-v10-presentation-animee/kit_flow/plans_geometrie.json public/clips src/clips.json voix_plans
# rendu
npm run render            # 9:16
npm run render:youtube    # 16:9
```

## Licences et crédits
- **Voix** :
  - modèle Kyutai TTS 1.6B (Kyutai, CC-BY 4.0) ;
  - voix de référence `cml-tts/fr/928_486_000075-0001` du dépôt `kyutai/tts-voices`, issue du jeu de données CML-TTS (CC-BY 4.0), lui-même tiré d'enregistrements LibriVox.
- **Contrôles** : faster-whisper (MIT), DNSMOS de Microsoft (paquet `speechmos`, MIT).
- **Animation de l'avatar** : Wan 2.2 S2V (Alibaba, Apache 2.0), via l'espace public Hugging Face `Wan-AI/Wan2.2-S2V`.
  - Les images de départ et les extraits de voix y ont été envoyés pour le calcul.
- **Avatar 3D** : fourni par ResyFlex.
  - Le logo d'origine a été remplacé par le vrai logo ResyFlex.
  - La virgule Nike a été effacée.
- **Musique et effets** : Mixkit (voir la v9). Ils ne sont pas redistribués ici ; `npm run sounds` les retélécharge.
- **Logo, photos et captures d'écran** : resy-flex.com.
