# Expert Prompt Studio

Deux outils dans une seule appli web :

1. **Expert Prompt** (`/expert`) : ton appli d'origine, sans modification. Elle écrit les histoires, les fiches perso P1, les scènes P2 et les animations P3 pour Grok Imagine.
   Hors de Claude, elle passe par `public/claude-shim.js`, qui envoie ses demandes à ta clé API Anthropic.
2. **Monteur** (`/monteur`) : il assemble les clips Grok. On peut couper les clips, régler la lumière et les couleurs, ajouter des sous-titres (y compris découpés par Claude), une musique, des transitions, et choisir le format (9:16, 4:5, 1:1, 16:9).
   Il exporte un `.zip` qui contient **le même montage en HyperFrames et en Remotion**, prêt à rendre sur ton ordinateur.

## Lancer en local

```bash
npm install
cp .env.example .env.local     # puis mets ta clé ANTHROPIC_API_KEY
npm run dev                    # http://localhost:3000
```

## Mettre en ligne sur Vercel

```bash
npm i -g vercel
vercel                         # première fois : relie le dossier à un projet
vercel env add ANTHROPIC_API_KEY
vercel env add APP_PASSWORD    # fortement conseillé : sinon tout le monde peut utiliser ta clé
vercel --prod
```

Tu peux aussi pousser le dossier sur GitHub et l'importer depuis vercel.com : c'est un projet Next.js standard, sans réglage particulier.

- Les réponses longues de Claude (écriture en qualité Max) peuvent durer plusieurs minutes. `app/api/claude/route.js` demande 300 s (`maxDuration`). Si ton offre Vercel limite moins, baisse cette valeur.
- Les images envoyées à Claude sont réduites dans le navigateur (1568 px, JPEG), pour rester sous la limite de 4,5 Mo par requête de Vercel.
- L'API Anthropic est facturée à l'usage, à part de l'abonnement Claude Pro.

## Rendu de la vidéo (sur ton ordinateur)

Vercel ne fait pas le rendu MP4 : il faut Chrome et ffmpeg pendant plusieurs minutes. Dans le monteur, clique sur **Exporter (.zip)**, dézippe l'archive, puis lance :

```bash
npm run prepare-media          # ffmpeg : coupe, lumière et couleurs, recadrage, musique
npm run render:hf        # rendu HyperFrames (conseillé)
npm run render:remotion  # ou le même montage avec Remotion
```

Il faut Node.js 22+ et ffmpeg. `npm run preview:hf` ouvre l'aperçu HyperFrames, et `npm run check:hf` vérifie la composition.

Pourquoi `prepare` ? HyperFrames demande de ne pas étalonner une vidéo avec des filtres CSS. Les coupes, la lumière, les couleurs et le cadrage sont donc appliqués une fois pour toutes par ffmpeg, et les deux moteurs reçoivent ensuite les mêmes clips déjà prêts.

## Sans l'interface

`lib/exporter.mjs` est le générateur partagé par le monteur et le skill.

```bash
node scripts/build.mjs mon-projet.json sortie/ dossier-des-medias/
```

## Organisation

```
app/page.jsx              accueil
app/monteur/Editor.jsx    le monteur (React, côté navigateur)
app/api/claude/route.js   pont vers l'API Anthropic (clé côté serveur)
lib/exporter.mjs          project.json → HyperFrames + Remotion + script ffmpeg
public/expert/index.html  ton appli Expert Prompt d'origine (+ 1 balise script)
public/claude-shim.js     remplace window.claude hors de Claude
scripts/build.mjs         la même génération en ligne de commande
```

Le montage en cours (et ses médias) est gardé dans le navigateur (localStorage + IndexedDB). Rien n'est envoyé à un serveur, sauf le texte et les images que tu demandes à Claude de traiter.

Licence Remotion : gratuite pour les particuliers et les petites structures. Une licence payante est demandée aux entreprises plus grandes (remotion.dev/license).
