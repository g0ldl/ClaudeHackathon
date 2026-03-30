# 🧠 NeuroLens

**Predict how the brain responds to visual content.**

NeuroLens simulates neural activation patterns for any visual input — UI screens, social media posts, presentation slides, advertisements, flyers — using Meta's [TribeV2](https://github.com/facebookresearch/tribev2) brain encoding model. Upload any image and get instant insights on attention capture, memory retention, and emotional response, mapped onto a 3D cortical surface.

![React](https://img.shields.io/badge/React-18-blue)
![Three.js](https://img.shields.io/badge/Three.js-r128-green)
![License](https://img.shields.io/badge/License-MIT-yellow)

---

## What It Does

- **Upload any visual content** — screenshots, slides, social posts, ads, flyers, wireframes
- **Select analysis dimensions** — Attention Capture, Memory & Retention, Emotional Response
- **Get a neural engagement score** with plain-English interpretation
- **Explore a 3D brain model** showing predicted cortical activation across 11 regions
- **Receive actionable findings** tailored to your selected analysis focus

## How It Works

NeuroLens is built on the research behind [TribeV2](https://github.com/facebookresearch/tribev2), a tri-modal foundation model from Meta FAIR that predicts fMRI brain responses to naturalistic stimuli.

**In production**, the pipeline would:
1. Process visual input through **V-JEPA2-Giant** (self-supervised visual encoder)
2. Feed features into an **8-layer temporal transformer** (D=1152)
3. Predict **fMRI BOLD responses** across ~20,000 vertices on the **fsaverage5** cortical mesh
4. Summarize activation across regions of interest (visual cortex, prefrontal, temporal, amygdala, hippocampus, insula, DMN)

**This demo** uses real-time image analysis heuristics (contrast, edge density, saturation, color temperature) to simulate TribeV2's predictions in the browser — no GPU required.

## Tech Stack

- **React 18** — UI framework
- **Three.js** — 3D brain visualization with interactive rotation
- **CSS Keyframe Animations** — Parallax star field background with mouse tracking
- **Canvas API** — Real-time image feature extraction

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Install & Run

```bash
git clone https://github.com/YOUR_USERNAME/neuro-ux-analyzer.git
cd neuro-ux-analyzer
npm install
npm start
```

Open [http://localhost:3000](http://localhost:3000).

### Project Structure

```
neuro-ux-analyzer/
├── public/
│   ├── index.html
│   ├── ZwADbt.gif          # fMRI brain scan visualization
│   └── bU76sv.gif          # decorative asset
├── src/
│   ├── App.js              # entire application
│   └── index.js            # React entry point
└── package.json
```

## Deploy to GitHub Pages

```bash
npm install gh-pages

# Add to package.json:
# "homepage": "https://YOUR_USERNAME.github.io/neuro-ux-analyzer"
# "predeploy": "npm run build"
# "deploy": "gh-pages -d build"

npm run deploy
```

## Analysis Dimensions

| Dimension | What It Measures | Key Brain Regions |
|---|---|---|
| **Attention Capture** | Visual salience, gaze anchoring, focus retention | Visual cortex (V1-V4), Parietal cortex, DMN |
| **Memory & Retention** | Encoding strength, recall likelihood | Hippocampus, Temporal lobe, Amygdala, Fusiform |
| **Emotional Response** | Limbic activation, affective valence | Insula, Amygdala, Limbic circuits |

## Built On

- [TribeV2](https://github.com/facebookresearch/tribev2) — A foundation model of vision, audition, and language for in-silico neuroscience (Meta FAIR)
- [fsaverage5](https://nilearn.github.io/dev/modules/description/fsaverage5.html) — Standard cortical surface mesh from FreeSurfer

## License

MIT

---

<p align="center">
  <sub>Built for demonstration purposes. Production deployment would require GPU infrastructure to run the full TribeV2 encoding pipeline.</sub>
</p>
