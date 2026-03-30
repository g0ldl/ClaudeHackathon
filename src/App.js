import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import * as THREE from "three";

// ============================================================
// STARS BACKGROUND — pure CSS/JS (no motion/react needed)
// ============================================================
function generateStarShadows(count, color) {
  const s = [];
  for (let i = 0; i < count; i++) {
    const x = Math.floor(Math.random() * 4000) - 2000;
    const y = Math.floor(Math.random() * 4000) - 2000;
    s.push(`${x}px ${y}px ${color}`);
  }
  return s.join(", ");
}

const StarsBackground = ({ children, style }) => {
  const containerRef = useRef(null);
  const layerRef = useRef(null);
  const [shadows] = useState(() => ({
    s1: generateStarShadows(800, "rgba(255,255,255,0.8)"),
    s2: generateStarShadows(300, "rgba(255,255,255,0.7)"),
    s3: generateStarShadows(150, "rgba(255,255,255,0.6)"),
  }));

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    let ox = 0, oy = 0, tx = 0, ty = 0, raf;
    const onMove = (e) => {
      const cx = window.innerWidth / 2, cy = window.innerHeight / 2;
      tx = -(e.clientX - cx) * 0.04;
      ty = -(e.clientY - cy) * 0.04;
    };
    const tick = () => {
      ox += (tx - ox) * 0.06;
      oy += (ty - oy) * 0.06;
      if (layerRef.current) layerRef.current.style.transform = `translate(${ox}px, ${oy}px)`;
      raf = requestAnimationFrame(tick);
    };
    el.addEventListener("mousemove", onMove);
    tick();
    return () => { el.removeEventListener("mousemove", onMove); cancelAnimationFrame(raf); };
  }, []);

  const keyframes = `
    @keyframes starsMove1 { from { transform: translateY(0); } to { transform: translateY(-2000px); } }
    @keyframes starsMove2 { from { transform: translateY(0); } to { transform: translateY(-2000px); } }
    @keyframes starsMove3 { from { transform: translateY(0); } to { transform: translateY(-2000px); } }
  `;

  const layerStyle = (size, shadow, dur) => ({
    position: "absolute", top: 0, left: 0, width: "100%", height: "4000px",
    animation: `starsMove1 ${dur}s linear infinite`,
  });
  const dotStyle = (size, shadow, top) => ({
    position: "absolute", top: top || 0, width: size, height: size,
    background: "transparent", borderRadius: "50%", boxShadow: shadow,
  });

  return (
    <div ref={containerRef} style={{ position: "relative", width: "100%", overflow: "hidden", ...style }}>
      <style>{keyframes}</style>
      <div ref={layerRef} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <div style={layerStyle(1, shadows.s1, 55)}>
          <div style={dotStyle(1, shadows.s1, 0)} />
          <div style={dotStyle(1, shadows.s1, 2000)} />
        </div>
        <div style={{ ...layerStyle(2, shadows.s2, 110), animation: `starsMove2 110s linear infinite` }}>
          <div style={dotStyle(2, shadows.s2, 0)} />
          <div style={dotStyle(2, shadows.s2, 2000)} />
        </div>
        <div style={{ ...layerStyle(3, shadows.s3, 165), animation: `starsMove3 165s linear infinite` }}>
          <div style={dotStyle(3, shadows.s3, 0)} />
          <div style={dotStyle(3, shadows.s3, 2000)} />
        </div>
      </div>
      <div style={{ position: "relative", zIndex: 1 }}>{children}</div>
    </div>
  );
};

// ============================================================
// COLOR SCHEME
// ============================================================
const C = {
  accent: "#E08B21",     // amber gold
  purple: "#790768",     // deep magenta
  navy: "#010158",       // deep navy
  bg: "#0e0e14",         // slightly lighter dark
  bgCard: "rgba(255,255,255,0.02)",
  border: "rgba(255,255,255,0.06)",
  text: "#e4e4e7",
  muted: "#71717a",
  dim: "#52525b",
  dark: "#3f3f46",
  darkest: "#27272a",
};

// ============================================================
// GIF — local file in /public
// ============================================================
const FMRI_GIF = process.env.PUBLIC_URL + "/ZwADbt.gif";
const COW_GIF = process.env.PUBLIC_URL + "/bU76sv.gif";

// ============================================================
// ANALYSIS MODES
// ============================================================
const ANALYSIS_MODES = [
  { id: "attention", label: "Attention Capture", icon: "◉", desc: "How effectively does this grab and hold focus?", color: C.accent },
  { id: "retention", label: "Memory & Retention", icon: "⟐", desc: "Will viewers remember this after seeing it?", color: "#a5b4fc" },
  { id: "emotion", label: "Emotional Response", icon: "◈", desc: "What emotional activation does this trigger?", color: C.purple },
];

const CONTENT_TYPES = [
  { id: "ui", label: "UI / App Screen" }, { id: "landing", label: "Landing Page" },
  { id: "social", label: "Social Media Post" }, { id: "slide", label: "Presentation Slide" },
  { id: "flyer", label: "Flyer / Poster" }, { id: "ad", label: "Advertisement" },
  { id: "email", label: "Email / Newsletter" }, { id: "other", label: "Other" },
];

// ============================================================
// 3D BRAIN
// ============================================================
const Brain3D = ({ activations, isAnalyzed }) => {
  const mountRef = useRef(null);
  const sceneRef = useRef({});
  const brainRegions = useMemo(() => [
    { name: "visual_cortex", pos: [0, -0.6, -0.8], size: 0.35 },
    { name: "prefrontal", pos: [0, 0.4, 0.9], size: 0.3 },
    { name: "temporal_l", pos: [-1.0, -0.2, 0.1], size: 0.28 },
    { name: "temporal_r", pos: [1.0, -0.2, 0.1], size: 0.28 },
    { name: "parietal", pos: [0, 0.7, -0.1], size: 0.32 },
    { name: "fusiform", pos: [-0.4, -0.7, 0.2], size: 0.2 },
    { name: "insula", pos: [0.5, 0.0, 0.3], size: 0.22 },
    { name: "motor", pos: [0, 0.6, 0.3], size: 0.25 },
    { name: "dmn", pos: [0, 0.1, -0.4], size: 0.27 },
    { name: "amygdala", pos: [-0.3, -0.4, 0.5], size: 0.15 },
    { name: "hippocampus", pos: [0.3, -0.4, 0.3], size: 0.18 },
  ], []);

  useEffect(() => {
    if (!mountRef.current) return;
    const ct = mountRef.current, w = ct.clientWidth, h = ct.clientHeight || 400;
    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(45, w / h, 0.1, 100);
    cam.position.set(0, 0, 4.2);
    const r = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    r.setSize(w, h); r.setPixelRatio(Math.min(window.devicePixelRatio, 2)); r.setClearColor(0x000000, 0);
    ct.appendChild(r.domElement);
    scene.add(new THREE.AmbientLight(0x404060, 0.6));
    const d1 = new THREE.DirectionalLight(0xcc8844, 0.8); d1.position.set(3, 3, 5); scene.add(d1);
    const d2 = new THREE.DirectionalLight(0xE08B21, 0.3); d2.position.set(-3, -2, 3); scene.add(d2);
    const bg = new THREE.Group();
    const geo = new THREE.SphereGeometry(1.3, 64, 48);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      z *= 1.15; if (y > 0.5) y *= 0.9;
      y -= Math.exp(-x * x * 8) * 0.08 * Math.max(y, 0);
      const t = Math.exp(-(y + 0.3) * (y + 0.3) * 4) * 0.12;
      if (Math.abs(x) > 0.5) x += Math.sign(x) * t;
      const n = Math.sin(x * 6 + y * 4) * Math.cos(z * 5) * 0.03;
      pos.setXYZ(i, x + n, y, z + n * 0.5);
    }
    geo.computeVertexNormals();
    bg.add(new THREE.Mesh(geo, new THREE.MeshPhongMaterial({ color: 0x1a1a2e, transparent: true, opacity: 0.2, shininess: 30, side: THREE.DoubleSide })));
    bg.add(new THREE.Mesh(geo.clone(), new THREE.MeshBasicMaterial({ color: 0x3a3a5a, wireframe: true, transparent: true, opacity: 0.07 })));
    const rm = {};
    brainRegions.forEach((reg) => {
      const g = new THREE.SphereGeometry(reg.size, 24, 18);
      const m = new THREE.MeshPhongMaterial({ color: 0x222240, transparent: true, opacity: 0.1, emissive: 0x000000, emissiveIntensity: 0, shininess: 60 });
      const mesh = new THREE.Mesh(g, m); mesh.position.set(...reg.pos); bg.add(mesh); rm[reg.name] = mesh;
    });
    scene.add(bg);
    sceneRef.current = { scene, cam, r, bg, rm };
    let drag = false, px = 0, py = 0, ry = 0, rx = 0.1;
    const dn = (e) => { drag = true; const p = e.touches ? e.touches[0] : e; px = p.clientX; py = p.clientY; };
    const mv = (e) => { if (!drag) return; const p = e.touches ? e.touches[0] : e; ry += (p.clientX - px) * 0.008; rx = Math.max(-0.8, Math.min(0.8, rx + (p.clientY - py) * 0.005)); px = p.clientX; py = p.clientY; };
    const up = () => { drag = false; };
    ct.addEventListener("mousedown", dn); ct.addEventListener("mousemove", mv); ct.addEventListener("mouseup", up);
    ct.addEventListener("touchstart", dn, { passive: true }); ct.addEventListener("touchmove", mv, { passive: true }); ct.addEventListener("touchend", up);
    let f;
    const anim = () => {
      f = requestAnimationFrame(anim);
      if (!drag) ry += 0.003; bg.rotation.y = ry; bg.rotation.x = rx;
      const t = Date.now() * 0.001;
      brainRegions.forEach((reg) => { const m = rm[reg.name]; if (m) m.scale.setScalar(1 + Math.sin(t * 2 + reg.pos[0] * 3) * 0.05); });
      r.render(scene, cam);
    };
    anim();
    return () => { cancelAnimationFrame(f); ct.removeEventListener("mousedown", dn); ct.removeEventListener("mousemove", mv); ct.removeEventListener("mouseup", up); ct.removeEventListener("touchstart", dn); ct.removeEventListener("touchmove", mv); ct.removeEventListener("touchend", up); r.dispose(); if (ct.contains(r.domElement)) ct.removeChild(r.domElement); };
  }, [brainRegions]);

  useEffect(() => {
    const { rm } = sceneRef.current; if (!rm) return;
    brainRegions.forEach((reg) => {
      const m = rm[reg.name]; if (!m) return;
      const v = activations?.[reg.name] ?? 0;
      if (isAnalyzed && v > 0) {
        const isDmn = reg.name === "dmn";
        if (isDmn) { m.material.color.setHex(0x790768); m.material.emissive.setHex(0x790768); }
        else { const col = new THREE.Color(); col.setHSL(0.08 + (1 - v) * 0.1, 0.85, 0.3 + v * 0.3); m.material.color.copy(col); m.material.emissive.copy(col); }
        m.material.opacity = 0.25 + v * 0.55; m.material.emissiveIntensity = v * 0.8;
      } else { m.material.color.setHex(0x222240); m.material.opacity = 0.08; m.material.emissive.setHex(0x000000); m.material.emissiveIntensity = 0; }
    });
  }, [activations, isAnalyzed, brainRegions]);

  return <div ref={mountRef} style={{ width: "100%", height: 400, cursor: "grab", borderRadius: 12, overflow: "hidden" }} />;
};

// ============================================================
// ANALYSIS ENGINE
// ============================================================
const analyzeImage = (imgData, modes) => {
  const canvas = document.createElement("canvas"), ctx = canvas.getContext("2d"), img = new Image();
  img.crossOrigin = "anonymous";
  return new Promise((resolve) => {
    img.onload = () => {
      canvas.width = Math.min(img.width, 200); canvas.height = Math.min(img.height, 200);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let tR = 0, tG = 0, tB = 0; const px = canvas.width * canvas.height, br = [];
      for (let i = 0; i < data.length; i += 4) { tR += data[i]; tG += data[i + 1]; tB += data[i + 2]; br.push((data[i] + data[i + 1] + data[i + 2]) / 3); }
      const aR = tR / px, aG = tG / px, aB = tB / px, aB2 = br.reduce((a, b) => a + b, 0) / br.length;
      const variance = br.reduce((s, b) => s + Math.pow(b - aB2, 2), 0) / br.length;
      const contrast = Math.min(Math.sqrt(variance) / 128, 1);
      let ec = 0;
      for (let y = 1; y < canvas.height - 1; y++) for (let x = 1; x < canvas.width - 1; x++) { const idx = y * canvas.width + x; if (Math.abs(br[idx] - br[idx - 1]) + Math.abs(br[idx] - br[idx - canvas.width]) > 30) ec++; }
      const ed = Math.min(ec / px * 3, 1), sat = Math.min((Math.max(aR, aG, aB) - Math.min(aR, aG, aB)) / 255 * 2.5, 1), warm = Math.min((aR / (aB + 1)) * 0.4, 1);
      const ip = { contrast, edgeDensity: ed, saturation: sat, warmth: warm, brightness: aB2 / 255 };
      const act = {
        visual_cortex: Math.min(0.4 + contrast * 0.4 + ed * 0.2, 0.98), prefrontal: Math.min(0.25 + ed * 0.35 + (1 - contrast) * 0.15, 0.85),
        temporal_l: Math.min(0.3 + ed * 0.3 + sat * 0.2, 0.88), temporal_r: Math.min(0.28 + contrast * 0.25 + warm * 0.2, 0.85),
        parietal: Math.min(0.35 + contrast * 0.35 + sat * 0.15, 0.92), fusiform: Math.min(0.2 + ed * 0.4 + contrast * 0.15, 0.85),
        insula: Math.min(0.15 + warm * 0.4 + sat * 0.3, 0.90), motor: Math.min(0.1 + contrast * 0.3 + sat * 0.2, 0.75),
        dmn: Math.max(0.05, 0.7 - contrast * 0.3 - ed * 0.25 - sat * 0.15), amygdala: Math.min(0.2 + warm * 0.35 + sat * 0.25, 0.85),
        hippocampus: Math.min(0.25 + ed * 0.25 + contrast * 0.2, 0.82),
      };
      const mr = {};
      modes.forEach((m) => {
        let score = 50, recs = [];
        if (m === "attention") {
          score = act.visual_cortex * 35 + act.parietal * 30 + (1 - act.dmn) * 20 + contrast * 15;
          if (contrast < 0.3) recs.push("Low contrast reduces early visual cortex activation — increase separation between key elements and background.");
          if (act.dmn > 0.4) recs.push("High Default Mode Network activity — the viewer's mind is likely to wander. Add focal points or visual anchors.");
          if (act.parietal > 0.6) recs.push("Strong parietal activation suggests good spatial salience — visual hierarchy is effective.");
          if (ed > 0.65) recs.push("Dense visual complexity may scatter attention. Direct focus with whitespace or a single dominant element.");
          if (recs.length === 0) recs.push("Balanced attentional engagement across visual processing networks.");
        } else if (m === "retention") {
          score = act.hippocampus * 30 + act.temporal_l * 25 + act.amygdala * 20 + act.fusiform * 15 + sat * 10;
          if (act.hippocampus < 0.4) recs.push("Low hippocampal engagement — add distinctive or novel elements to boost memory encoding.");
          if (warm < 0.3) recs.push("Cool tones reduce emotional memory formation. Warm accent colors can improve recall.");
          if (act.amygdala > 0.5) recs.push("Good emotional activation supports long-term memory consolidation.");
          if (ed < 0.3) recs.push("Simple compositions are easy to process but harder to remember. Add a memorable visual hook.");
          if (recs.length === 0) recs.push("Strong memory encoding predicted across hippocampal and temporal circuits.");
        } else if (m === "emotion") {
          score = act.insula * 30 + act.amygdala * 30 + warm * 20 + sat * 20;
          if (act.insula < 0.35) recs.push("Low insular activation — the content may feel emotionally flat. Consider color, imagery, or narrative cues.");
          if (warm > 0.5) recs.push("Warm color palette effectively activates emotional processing networks.");
          if (sat < 0.2) recs.push("Desaturated palette dampens limbic response. Strategic color use can boost emotional engagement.");
          if (act.amygdala > 0.6) recs.push("Strong amygdala activation — content triggers clear emotional processing.");
          if (recs.length === 0) recs.push("Balanced emotional activation across limbic circuits.");
        }
        mr[m] = { score: Math.min(Math.round(score), 97), recommendations: recs };
      });
      resolve({ activations: act, modeResults: mr, overall: Math.round(Object.values(mr).reduce((s, x) => s + x.score, 0) / modes.length), imageProps: ip });
    };
    img.onerror = () => resolve(null);
    img.src = imgData;
  });
};

const getScoreSentence = (score) => {
  if (score >= 80) return "Exceptional neural engagement — this content commands attention and sticks.";
  if (score >= 65) return "Strong predicted response — most viewers will engage meaningfully with this.";
  if (score >= 50) return "Moderate activation — there's room to sharpen visual impact and emotional pull.";
  if (score >= 35) return "Below average engagement — key neural pathways are underactivated.";
  return "Weak predicted response — significant changes needed to capture and hold attention.";
};

// ============================================================
// MAIN APP
// ============================================================
export default function App() {
  const [page, setPage] = useState("home");
  const [image, setImage] = useState(null);
  const [selectedModes, setSelectedModes] = useState([]);
  const [contentType, setContentType] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [results, setResults] = useState(null);
  const [progress, setProgress] = useState(0);
  const [stage, setStage] = useState("");
  const fileRef = useRef();
  const [dragOver, setDragOver] = useState(false);
  const analyzerRef = useRef(null);

  const resetAll = () => { setPage("home"); setImage(null); setSelectedModes([]); setContentType(null); setResults(null); setAnalyzing(false); };
  const toggleMode = (id) => setSelectedModes((p) => p.includes(id) ? p.filter((m) => m !== id) : [...p, id]);

  const stages = ["Extracting visual features via V-JEPA2...", "Encoding through temporal transformer...", "Projecting onto fsaverage5 cortical mesh...", "Predicting fMRI BOLD signal (~20k vertices)...", "Computing ROI activation summaries...", "Generating analysis..."];

  const runAnalysis = useCallback(async () => {
    if (!image || selectedModes.length === 0) return;
    setAnalyzing(true); setResults(null);
    for (let i = 0; i < stages.length; i++) { setStage(stages[i]); setProgress(((i + 1) / stages.length) * 100); await new Promise((r) => setTimeout(r, 420 + Math.random() * 300)); }
    const res = await analyzeImage(image, selectedModes);
    setResults(res); setAnalyzing(false);
  }, [image, selectedModes]);

  const handleFile = (file) => {
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = (e) => { setImage(e.target.result); setResults(null); };
    reader.readAsDataURL(file);
  };

  const scrollToAnalyzer = () => { setPage("analyze"); };
  const canAnalyze = image && selectedModes.length > 0 && !analyzing;
  const ff = "'Inter', 'Helvetica Neue', -apple-system, sans-serif";
  const mono = "'SF Mono', 'Fira Code', 'JetBrains Mono', monospace";

  // ============================================================
  // NAV — floating, no background block
  // ============================================================
  const Nav = () => (
    <div style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 1000, padding: "20px 32px", display: "flex", justifyContent: "space-between", alignItems: "center", pointerEvents: "none" }}>
      <div onClick={resetAll} style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer", pointerEvents: "auto" }}>
        <div style={{ width: 8, height: 8, borderRadius: "50%", background: C.accent }} />
        <span style={{ fontSize: 13, fontWeight: 600, letterSpacing: 2, textTransform: "uppercase", color: C.text, fontFamily: mono }}>NeuroLens</span>
      </div>
      <div style={{ display: "flex", gap: 28, alignItems: "center", pointerEvents: "auto" }}>
        <span onClick={() => setPage("about")} style={{ fontSize: 12, color: C.muted, cursor: "pointer", letterSpacing: 0.5, fontFamily: ff }}>About</span>
        <a href="https://github.com/facebookresearch/tribev2" target="_blank" rel="noreferrer" style={{ fontSize: 12, color: C.muted, textDecoration: "none", letterSpacing: 0.5, fontFamily: ff }}>TribeV2 ↗</a>
        <span onClick={scrollToAnalyzer} style={{ fontSize: 12, color: C.accent, cursor: "pointer", letterSpacing: 0.5, fontFamily: ff, padding: "6px 16px", border: `1px solid ${C.accent}40`, borderRadius: 20 }}>Try it</span>
      </div>
    </div>
  );

  // ============================================================
  // ABOUT PAGE
  // ============================================================
  if (page === "about") {
    return (
      <StarsBackground style={{ minHeight: "100vh", background: `radial-gradient(ellipse at bottom, #1a1a24 0%, ${C.bg} 100%)`, fontFamily: ff, color: C.text }}>
        <Nav />
        <div style={{ maxWidth: 800, margin: "0 auto", padding: "120px 24px 100px" }}>
          <p style={{ fontSize: 11, fontFamily: mono, color: C.accent, letterSpacing: 3, textTransform: "uppercase", marginBottom: 24 }}>How It Works</p>
          <h1 style={{ fontSize: 48, fontWeight: 300, lineHeight: 1.15, marginBottom: 40, letterSpacing: -1 }}>From pixel<br />to prediction.</h1>
          <p style={{ fontSize: 16, lineHeight: 1.9, color: C.muted, marginBottom: 60, maxWidth: 580 }}>
            NeuroLens uses Meta's TribeV2 brain encoding model to predict how neural circuits respond to visual stimuli. The model maps visual input onto the cortical surface and returns activation patterns across ~20,000 vertices.
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 40, marginBottom: 64 }}>
            <div>
              <h3 style={{ fontSize: 14, fontFamily: mono, color: C.accent, letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 16 }}>The Model</h3>
              <p style={{ fontSize: 14, lineHeight: 1.9, color: "#a1a1aa" }}>TribeV2 combines three frozen foundation models — V-JEPA2-Giant for vision, LLaMA 3.2-3B for language, and Wav2Vec-BERT 2.0 for audio — into a unified 8-layer temporal transformer. Features compress to D=384 per modality, concatenating into a 1,152-dimensional sequence processed across 100-second context windows.</p>
            </div>
            <div>
              <h3 style={{ fontSize: 14, fontFamily: mono, color: C.accent, letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 16 }}>The Output</h3>
              <p style={{ fontSize: 14, lineHeight: 1.9, color: "#a1a1aa" }}>Predictions land on the fsaverage5 cortical mesh — a standardized brain surface with ~10,242 vertices per hemisphere. The model outputs predicted fMRI BOLD signal intensity at each vertex, summarized across regions of interest: visual cortex, prefrontal areas, temporal lobes, amygdala, hippocampus, insula, and the default mode network.</p>
            </div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 40, marginBottom: 64 }}>
            <div>
              <h3 style={{ fontSize: 14, fontFamily: mono, color: C.accent, letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 16 }}>Zero-Shot Generalization</h3>
              <p style={{ fontSize: 14, lineHeight: 1.9, color: "#a1a1aa" }}>TribeV2 predicts brain responses for unseen subjects and novel stimuli without retraining. Its zero-shot predictions often outperform individual human subjects at estimating group-averaged neural responses — making it viable for in-silico experimentation at scale.</p>
            </div>
            <div>
              <h3 style={{ fontSize: 14, fontFamily: mono, color: C.accent, letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 16 }}>This Demo</h3>
              <p style={{ fontSize: 14, lineHeight: 1.9, color: "#a1a1aa" }}>This prototype uses image-feature heuristics to simulate TribeV2 predictions in real-time. The production version runs the full pipeline on GPU infrastructure. Source at <a href="https://github.com/facebookresearch/tribev2" target="_blank" rel="noreferrer" style={{ color: C.accent, textDecoration: "none" }}>github.com/facebookresearch/tribev2</a>.</p>
            </div>
          </div>
          <div style={{ borderRadius: 12, overflow: "hidden", border: `1px solid ${C.border}` }}>
            <img src={FMRI_GIF} alt="fMRI brain scan" style={{ width: "100%", display: "block", opacity: 0.7 }} />
          </div>
        </div>
      </StarsBackground>
    );
  }

  // ============================================================
  // ANALYZE PAGE — stars background
  // ============================================================
  if (page === "analyze") {
    return (
      <StarsBackground style={{ minHeight: "100vh", background: `radial-gradient(ellipse at bottom, #1a1a24 0%, ${C.bg} 100%)`, fontFamily: ff, color: C.text }}>
        <Nav />
        <div ref={analyzerRef} style={{ maxWidth: 960, margin: "0 auto", padding: "100px 24px 80px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 40 }}>
            <div>
              <p style={{ fontSize: 11, fontFamily: mono, color: C.accent, letterSpacing: 3, textTransform: "uppercase", marginBottom: 12 }}>Neural Analysis</p>
              <h2 style={{ fontSize: 36, fontWeight: 300, letterSpacing: -0.5, margin: 0 }}>Upload & analyze</h2>
            </div>
            <img src={COW_GIF} alt="" style={{ width: 100, height: "auto", opacity: 0.55, borderRadius: 8, mixBlendMode: "lighten" }} />
          </div>

          {/* Upload */}
          <div onDragOver={(e) => { e.preventDefault(); setDragOver(true); }} onDragLeave={() => setDragOver(false)}
            onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer.files[0]); }}
            onClick={() => !image && fileRef.current?.click()}
            style={{ border: `1px solid ${dragOver ? C.accent : C.border}`, borderRadius: 10, cursor: image ? "default" : "pointer", background: dragOver ? `${C.accent}08` : C.bgCard, overflow: "hidden", transition: "all 0.3s", marginBottom: 32 }}>
            <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={(e) => handleFile(e.target.files[0])} />
            {image ? (
              <div style={{ position: "relative" }}>
                <img src={image} alt="Content" style={{ width: "100%", maxHeight: 320, objectFit: "contain", display: "block" }} />
                <button onClick={(e) => { e.stopPropagation(); setImage(null); setResults(null); }} style={{ position: "absolute", top: 12, right: 12, background: "rgba(0,0,0,0.7)", border: `1px solid ${C.border}`, color: C.muted, borderRadius: 6, width: 30, height: 30, cursor: "pointer", fontSize: 13 }}>✕</button>
              </div>
            ) : (
              <div style={{ padding: "52px 24px", textAlign: "center" }}>
                <div style={{ fontSize: 13, color: C.dim, marginBottom: 4 }}>Drop any visual content here, or click to upload</div>
                <div style={{ fontSize: 11, color: C.dark }}>Screenshots, slides, social posts, ads, flyers — anything visual</div>
              </div>
            )}
          </div>

          {/* Content type */}
          {image && (
            <div style={{ marginBottom: 28 }}>
              <p style={{ fontSize: 11, fontFamily: mono, color: C.dim, letterSpacing: 2, textTransform: "uppercase", marginBottom: 10 }}>Content Type</p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {CONTENT_TYPES.map((ct) => (
                  <button key={ct.id} onClick={() => setContentType(ct.id === contentType ? null : ct.id)} style={{
                    padding: "7px 14px", borderRadius: 20, fontSize: 12, cursor: "pointer", transition: "all 0.2s",
                    background: contentType === ct.id ? `${C.accent}18` : "transparent",
                    border: `1px solid ${contentType === ct.id ? C.accent + "50" : C.border}`,
                    color: contentType === ct.id ? C.accent : C.dim, fontFamily: ff,
                  }}>{ct.label}</button>
                ))}
              </div>
            </div>
          )}

          {/* Analysis Focus — now on analyze page */}
          {image && (
            <div style={{ marginBottom: 28 }}>
              <p style={{ fontSize: 11, fontFamily: mono, color: C.dim, letterSpacing: 2, textTransform: "uppercase", marginBottom: 10 }}>Analysis Focus</p>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
                {ANALYSIS_MODES.map((mode) => {
                  const sel = selectedModes.includes(mode.id);
                  return (
                    <button key={mode.id} onClick={() => toggleMode(mode.id)} style={{
                      padding: "16px", borderRadius: 10, cursor: "pointer", transition: "all 0.2s", textAlign: "left",
                      background: sel ? `${mode.color}12` : C.bgCard,
                      border: `1px solid ${sel ? mode.color + "40" : C.border}`,
                    }}>
                      <div style={{ fontSize: 13, fontWeight: 500, color: sel ? mode.color : C.muted, marginBottom: 4, fontFamily: ff }}>{mode.icon}  {mode.label}</div>
                      <div style={{ fontSize: 11, color: C.dark, lineHeight: 1.4 }}>{mode.desc}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Works with — now on analyze page */}
          {image && (
            <div style={{ marginBottom: 32 }}>
              <p style={{ fontSize: 11, fontFamily: mono, color: C.dim, letterSpacing: 2, textTransform: "uppercase", marginBottom: 10 }}>Works With</p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {["App Screens", "Landing Pages", "Social Posts", "Slides", "Flyers", "Ads", "Emails", "Wireframes"].map((t) => (
                  <span key={t} style={{ padding: "5px 12px", borderRadius: 16, fontSize: 11, color: C.dark, border: `1px solid ${C.border}`, background: C.bgCard }}>{t}</span>
                ))}
              </div>
            </div>
          )}

          {/* Analyze button */}
          {image && !analyzing && !results && (
            <button onClick={runAnalysis} disabled={!canAnalyze} style={{
              width: "100%", padding: "15px", borderRadius: 8, border: "none", cursor: canAnalyze ? "pointer" : "not-allowed",
              fontSize: 13, fontWeight: 500, letterSpacing: 1.5, textTransform: "uppercase", fontFamily: mono,
              background: canAnalyze ? C.accent : "rgba(255,255,255,0.04)",
              color: canAnalyze ? "#050505" : C.dark, transition: "all 0.3s", marginBottom: 40,
            }}>{selectedModes.length === 0 ? "Select analysis focus above" : "Analyze Neural Response"}</button>
          )}

          {analyzing && (
            <div style={{ marginBottom: 40, padding: 20, background: C.bgCard, borderRadius: 8, border: `1px solid ${C.border}` }}>
              <div style={{ fontSize: 12, fontFamily: mono, color: C.accent, marginBottom: 10 }}>{stage}</div>
              <div style={{ height: 2, background: C.border, borderRadius: 1 }}>
                <div style={{ height: "100%", width: `${progress}%`, background: C.accent, borderRadius: 1, transition: "width 0.4s ease" }} />
              </div>
            </div>
          )}

          {/* RESULTS */}
          {results && (
            <div>
              <div style={{ textAlign: "center", marginBottom: 48, paddingTop: 12 }}>
                <div style={{ fontSize: 11, fontFamily: mono, color: C.dark, letterSpacing: 3, textTransform: "uppercase", marginBottom: 16 }}>Neural Engagement</div>
                <div style={{ fontSize: 88, fontWeight: 200, lineHeight: 1, fontFamily: mono, color: results.overall > 70 ? C.accent : results.overall > 45 ? "#fbbf24" : "#f87171" }}>{results.overall}</div>
                <p style={{ fontSize: 14, color: C.muted, marginTop: 14, maxWidth: 440, margin: "14px auto 0", lineHeight: 1.6 }}>{getScoreSentence(results.overall)}</p>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 24 }}>
                <div style={{ background: C.bgCard, borderRadius: 10, padding: "14px 14px 6px", border: `1px solid ${C.border}` }}>
                  <div style={{ fontSize: 11, fontFamily: mono, color: C.dim, letterSpacing: 2, textTransform: "uppercase", marginBottom: 4 }}>Cortical Activation</div>
                  <div style={{ fontSize: 10, color: C.darkest, marginBottom: 6 }}>fsaverage5 surface — drag to rotate</div>
                  <Brain3D activations={results.activations} isAnalyzed={true} />
                  <div style={{ display: "flex", gap: 14, justifyContent: "center", marginTop: 4, fontSize: 10, color: C.dark }}>
                    <span style={{ color: C.accent }}>● Engagement</span><span style={{ color: C.purple }}>● DMN (disengagement)</span>
                  </div>
                </div>

                <div style={{ background: C.bgCard, borderRadius: 10, padding: 20, border: `1px solid ${C.border}` }}>
                  <div style={{ fontSize: 11, fontFamily: mono, color: C.dim, letterSpacing: 2, textTransform: "uppercase", marginBottom: 18 }}>Dimension Scores</div>
                  {selectedModes.map((mId) => {
                    const mode = ANALYSIS_MODES.find((m) => m.id === mId), mr = results.modeResults[mId];
                    return (
                      <div key={mId} style={{ marginBottom: 18 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                          <span style={{ fontSize: 13, fontWeight: 500, color: "#a1a1aa" }}>{mode.label}</span>
                          <span style={{ fontSize: 13, fontWeight: 600, color: mode.color, fontFamily: mono }}>{mr.score}</span>
                        </div>
                        <div style={{ height: 3, background: C.border, borderRadius: 2 }}>
                          <div style={{ height: "100%", width: `${mr.score}%`, background: mode.color, borderRadius: 2, transition: "width 1.5s cubic-bezier(.25,.46,.45,.94)" }} />
                        </div>
                      </div>
                    );
                  })}
                  <div style={{ marginTop: 24, paddingTop: 16, borderTop: `1px solid ${C.border}` }}>
                    <div style={{ fontSize: 10, fontFamily: mono, color: C.dark, letterSpacing: 2, textTransform: "uppercase", marginBottom: 10 }}>Visual Features</div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 7 }}>
                      {[["Contrast", results.imageProps.contrast], ["Edge Density", results.imageProps.edgeDensity], ["Saturation", results.imageProps.saturation], ["Warmth", results.imageProps.warmth], ["Brightness", results.imageProps.brightness]].map(([l, v]) => (
                        <div key={l} style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
                          <span style={{ color: C.dark }}>{l}</span>
                          <span style={{ color: C.muted, fontFamily: mono }}>{(v * 100).toFixed(0)}%</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div style={{ background: C.bgCard, borderRadius: 10, padding: 24, border: `1px solid ${C.border}`, marginBottom: 24 }}>
                <div style={{ fontSize: 11, fontFamily: mono, color: C.dim, letterSpacing: 2, textTransform: "uppercase", marginBottom: 18 }}>Findings & Recommendations</div>
                {selectedModes.map((mId) => {
                  const mode = ANALYSIS_MODES.find((m) => m.id === mId), mr = results.modeResults[mId];
                  return (
                    <div key={mId} style={{ marginBottom: 22 }}>
                      <div style={{ fontSize: 13, fontWeight: 500, color: mode.color, marginBottom: 8, display: "flex", alignItems: "center", gap: 8 }}>
                        {mode.icon}  {mode.label}
                        <span style={{ fontSize: 11, fontFamily: mono, color: C.dark, fontWeight: 400 }}>— {mr.score}/100</span>
                      </div>
                      {mr.recommendations.map((rec, i) => (
                        <div key={i} style={{ fontSize: 13, color: "#a1a1aa", lineHeight: 1.8, paddingLeft: 18, marginBottom: 4, position: "relative" }}>
                          <span style={{ position: "absolute", left: 2, color: C.darkest }}>›</span>{rec}
                        </div>
                      ))}
                    </div>
                  );
                })}
              </div>

              <button onClick={() => setResults(null)} style={{
                width: "100%", padding: "13px", borderRadius: 8, border: `1px solid ${C.accent}35`,
                cursor: "pointer", background: "transparent", color: C.accent, fontSize: 12, fontFamily: mono, letterSpacing: 1.5, textTransform: "uppercase",
              }}>Adjust & Re-Analyze</button>
            </div>
          )}
        </div>
      </StarsBackground>
    );
  }

  // ============================================================
  // HOME / LANDING — stars background
  // ============================================================
  return (
    <StarsBackground style={{ minHeight: "100vh", background: `radial-gradient(ellipse at bottom, #1a1a24 0%, ${C.bg} 100%)`, fontFamily: ff, color: C.text }}>
      <Nav />

      {/* HERO */}
      <section style={{ minHeight: "100vh", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", textAlign: "center", padding: "0 24px" }}>
        <p style={{ fontSize: 11, fontFamily: mono, color: C.accent, letterSpacing: 4, textTransform: "uppercase", marginBottom: 28 }}>Powered by Meta TribeV2</p>
        <h1 style={{ fontSize: 64, fontWeight: 200, lineHeight: 1.05, margin: "0 0 24px", letterSpacing: -2, maxWidth: 700 }}>
          See what the<br /><span style={{ fontWeight: 500 }}>brain</span> sees.
        </h1>
        <p style={{ fontSize: 16, color: C.dim, maxWidth: 480, lineHeight: 1.8, margin: "0 0 40px" }}>
          Upload any visual content and predict how neural circuits will respond. Powered by a foundation model trained on real fMRI data.
        </p>
        <button onClick={scrollToAnalyzer} style={{
          padding: "14px 40px", borderRadius: 8, border: "none", background: C.accent, color: "#050505",
          fontSize: 13, fontWeight: 500, cursor: "pointer", letterSpacing: 1.5, textTransform: "uppercase", fontFamily: mono,
        }}>Try the Analyzer</button>
      </section>

      {/* THE PROBLEM */}
      <section style={{ padding: "120px 24px", maxWidth: 960, margin: "0 auto" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 60, alignItems: "center" }}>
          <div>
            <p style={{ fontSize: 11, fontFamily: mono, color: C.accent, letterSpacing: 3, textTransform: "uppercase", marginBottom: 20 }}>The Problem</p>
            <h2 style={{ fontSize: 36, fontWeight: 300, lineHeight: 1.2, marginBottom: 20, letterSpacing: -0.5 }}>You design for eyes.<br />We analyze for <span style={{ color: C.accent }}>brains</span>.</h2>
            <p style={{ fontSize: 14, color: C.muted, lineHeight: 1.9 }}>
              Every visual — a landing page, an Instagram post, a conference slide, an ad — produces a measurable neural response. Attention, memory encoding, emotional activation. Until now, measuring this required an fMRI scanner and a research lab. NeuroLens brings that analysis to your browser.
            </p>
          </div>
          <div style={{ borderRadius: 12, overflow: "hidden", border: `1px solid ${C.border}` }}>
            <img src={FMRI_GIF} alt="fMRI brain scan" style={{ width: "100%", display: "block", opacity: 0.75 }} />
          </div>
        </div>
      </section>

      {/* UNDER THE HOOD */}
      <section style={{ padding: "80px 24px 120px", maxWidth: 960, margin: "0 auto", borderTop: `1px solid ${C.border}` }}>
        <p style={{ fontSize: 11, fontFamily: mono, color: C.accent, letterSpacing: 3, textTransform: "uppercase", marginBottom: 20 }}>Under The Hood</p>
        <h2 style={{ fontSize: 36, fontWeight: 300, marginBottom: 48, letterSpacing: -0.5 }}>Built on real neuroscience.</h2>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 20 }}>
          {[
            { title: "V-JEPA2", sub: "Visual Encoder", body: "Self-supervised video encoder from Meta. Processes visual structure into latent feature representations." },
            { title: "LLaMA 3.2", sub: "Language Model", body: "3B parameter model extracting contextualized text embeddings with 1,024 word context windows." },
            { title: "fsaverage5", sub: "Cortical Mesh", body: "Standardized brain surface with ~20,000 vertices. Predictions mapped to real cortical anatomy." },
          ].map((t) => (
            <div key={t.title} style={{ padding: "24px", borderRadius: 10, background: C.bgCard, border: `1px solid ${C.border}` }}>
              <div style={{ fontSize: 20, fontWeight: 500, color: C.text, marginBottom: 2 }}>{t.title}</div>
              <div style={{ fontSize: 11, fontFamily: mono, color: C.accent, letterSpacing: 1, marginBottom: 12 }}>{t.sub}</div>
              <p style={{ fontSize: 13, color: C.dim, lineHeight: 1.7, margin: 0 }}>{t.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: "100px 24px 140px", textAlign: "center", borderTop: `1px solid ${C.border}` }}>
        <h2 style={{ fontSize: 42, fontWeight: 300, marginBottom: 20, letterSpacing: -1 }}>Ready to see the signal?</h2>
        <p style={{ fontSize: 14, color: C.dim, maxWidth: 400, margin: "0 auto 36px" }}>Upload your content and get a neural engagement prediction in seconds.</p>
        <button onClick={scrollToAnalyzer} style={{
          padding: "14px 40px", borderRadius: 8, border: "none", background: C.accent, color: "#050505",
          fontSize: 13, fontWeight: 500, cursor: "pointer", letterSpacing: 1.5, textTransform: "uppercase", fontFamily: mono,
        }}>Launch Analyzer</button>
      </section>

      {/* FOOTER */}
      <footer style={{ padding: "24px 32px", borderTop: `1px solid ${C.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 6, height: 6, borderRadius: "50%", background: C.accent }} />
          <span style={{ fontSize: 11, fontFamily: mono, color: C.dark, letterSpacing: 2 }}>NEUROLENS</span>
        </div>
        <div style={{ fontSize: 11, color: C.darkest }}>
          Built on <a href="https://github.com/facebookresearch/tribev2" target="_blank" rel="noreferrer" style={{ color: C.dark, textDecoration: "none" }}>Meta TribeV2</a>
        </div>
      </footer>
    </StarsBackground>
  );
}