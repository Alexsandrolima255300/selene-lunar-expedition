# SELENE — Watch the Earth rise

Estudo de design / conceito de expedição lunar, peça de portfólio. Site one-page com hero em camadas (poeira cósmica que limpa no scroll e a Terra nascendo no horizonte lunar), trajetória Terra → Lua desenhada com o scroll, mission log, classes de missão e lista de espera.

Stack: Vite + React + TypeScript + Tailwind CSS v4 + Lenis.

```bash
npm install
npm run dev
npm run build
```

Os assets binários (camadas do hero e stills) ficam versionados em base64 em `assets/` e são decodificados para `public/` automaticamente no `npm run dev`/`npm run build` (script `scripts/decode-assets.mjs`).
