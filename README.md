![Dot plate with a pink circle hidden among yellow dots](docs/readme-banner.jpg)

# Chroma - Color Vision Quest for Kids

Chroma is a child-friendly color vision screening web app designed for 5-6 year olds:
1. **Stage 1 (Hidden Shapes):** Pseudo-isochromatic dot plates with shape masks (Star, Heart, Circle, Triangle, Square, Cloud) using randomized OKLab luminance noise.
2. **Stage 2 (Magic Coloring):** Color-by-symbol matching test using paired protan/deutan/tritan confusion colors.
3. **Parent Report & Optometry summary:** Clear non-diagnostic report with confidence metrics.
4. **See Through Their Eyes Photo Filter:** Machado (2009) matrix simulation on device camera/photos with interactive split slider.

## How to Run Locally

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## How to Build for Production & DreamHost

```bash
# Build static bundle to /chroma-web
npm run build

# Preview locally
npm run preview
```

### Hosting on DreamHost (Shared / Regular Web Hosting)
The `chroma-web/` folder is pre-built with relative asset paths (`./`) and an Apache `.htaccess` configuration, so you can upload it directly to DreamHost without needing Node.js on the server:
- **Subfolder hosting (`https://yourdomain.com/chroma-web/`):** Upload the entire `chroma-web` folder into your domain's web directory (e.g., `/home/username/yourdomain.com/chroma-web/`).
- **Root domain or subdomain hosting (`https://yourdomain.com/` or `https://chroma.yourdomain.com/`):** Upload the *contents* of `chroma-web/` (`index.html`, `.htaccess`, `favicon.svg`, and `assets/`) into your domain's web root directory, or set your domain's Web Directory in the DreamHost panel to point directly to `chroma-web`.
