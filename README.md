# Scientific Calculator

A full scientific / programmer / graphing calculator built with React, TypeScript, Vite, Tailwind CSS, mathjs, and Recharts. No backend — runs entirely in the browser.

## Deploy without installing anything locally

### Option 1: StackBlitz (fastest — live URL in under a minute)
1. Go to https://stackblitz.com
2. Choose "Import from GitHub" (if you push this folder to a repo), or click "New Project" → "Upload Folder" and select this project folder.
3. StackBlitz installs dependencies and starts the dev server automatically in your browser. Click "Open in New Tab" to get a live, shareable link. Use the "Deploy" button in StackBlitz to publish it permanently.

### Option 2: Netlify Drop (permanent public URL, no account needed for a quick test)
1. Run the project through StackBlitz first (above) to get a built `dist` folder, **or**
2. Push this folder to a GitHub repo, go to https://app.netlify.com, click "Add new site" → "Import an existing project," connect the repo. Netlify reads `netlify.toml` in this folder and builds it automatically (`npm run build`, publishes `dist`).

### Option 3: Vercel
1. Push this folder to a GitHub repo.
2. Go to https://vercel.com/new, import the repo. Vercel reads `vercel.json` and builds automatically.

## Local development (optional)
```bash
npm install
npm run dev      # local dev server
npm run build    # production build to dist/
npm run test     # run the calculation-engine test suite
```
