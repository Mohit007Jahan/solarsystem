import * as THREE from 'three';

function createRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Generates a crisp offline cratered Moon CanvasTexture */
export function createProceduralMoonTexture(): THREE.CanvasTexture {
  const width = 512;
  const height = 256;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#b9bcc2';
    ctx.fillRect(0, 0, width, height);

    const rand = createRng(1337);

    // Dark basaltic maria
    for (let i = 0; i < 30; i++) {
      const x = rand() * width;
      const y = rand() * height;
      const r = 16 + rand() * 44;
      const grad = ctx.createRadialGradient(x, y, 2, x, y, r);
      grad.addColorStop(0, 'rgba(84, 88, 98, 0.4)');
      grad.addColorStop(1, 'rgba(84, 88, 98, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Impact craters with bright ejecta rims
    for (let i = 0; i < 180; i++) {
      const x = rand() * width;
      const y = rand() * height;
      const r = 1.2 + rand() * 9.5;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(68, 72, 82, ${0.18 + rand() * 0.18})`;
      ctx.fill();
      ctx.lineWidth = 0.85;
      ctx.strokeStyle = `rgba(228, 232, 238, ${0.14 + rand() * 0.18})`;
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Generates a matching subtle grayscale crater/ridge bump map for rocky bodies */
export function createTerrainBumpTexture(seed = 101, density = 140): THREE.CanvasTexture {
  const width = 256;
  const height = 128;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, width, height);
    const rand = createRng(seed);

    // Broad elevation patches
    for (let i = 0; i < 40; i++) {
      const x = rand() * width;
      const y = rand() * height;
      const r = 10 + rand() * 26;
      const lum = Math.round(92 + rand() * 72);
      const grad = ctx.createRadialGradient(x, y, 1, x, y, r);
      grad.addColorStop(0, `rgba(${lum},${lum},${lum},0.45)`);
      grad.addColorStop(1, `rgba(${lum},${lum},${lum},0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Crisp crater depressions & raised rims
    for (let i = 0; i < density; i++) {
      const x = rand() * width;
      const y = rand() * height;
      const r = 1 + rand() * 5.5;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(38, 38, 38, ${0.28 + rand() * 0.25})`;
      ctx.fill();
      ctx.lineWidth = 0.8;
      ctx.strokeStyle = `rgba(218, 218, 218, ${0.22 + rand() * 0.2})`;
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

/** Generates a crisp offline icy Pluto texture (with Tombaugh Regio heart patch) */
export function createProceduralPlutoTexture(): THREE.CanvasTexture {
  const width = 256;
  const height = 128;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#b9a89a';
    ctx.fillRect(0, 0, width, height);

    const rand = createRng(2015);

    for (let i = 0; i < 28; i++) {
      const x = rand() * width;
      const y = rand() * height;
      const r = 14 + rand() * 34;
      const grad = ctx.createRadialGradient(x, y, 2, x, y, r);
      grad.addColorStop(0, 'rgba(118, 86, 70, 0.42)');
      grad.addColorStop(1, 'rgba(118, 86, 70, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    const heart = ctx.createRadialGradient(132, 62, 4, 132, 62, 34);
    heart.addColorStop(0, 'rgba(236, 232, 226, 0.88)');
    heart.addColorStop(0.6, 'rgba(222, 215, 206, 0.48)');
    heart.addColorStop(1, 'rgba(222, 215, 206, 0)');
    ctx.fillStyle = heart;
    ctx.beginPath();
    ctx.arc(132, 62, 34, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Generates swirling transparent white atmospheric clouds for Earth */
export function createEarthCloudsTexture(): THREE.CanvasTexture {
  const width = 512;
  const height = 256;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, width, height);
    const rand = createRng(8821);

    // Banded mid-latitude & equatorial cloud wisps (wrap smoothly across X seam)
    for (let i = 0; i < 190; i++) {
      const x = rand() * width;
      // Bias slightly toward equatorial and temperate storm belts
      const band = rand() < 0.55 ? 0.25 + rand() * 0.5 : rand();
      const y = band * height;
      const rx = 10 + rand() * 34;
      const ry = 3 + rand() * 11;
      const alpha = 0.08 + rand() * 0.16;

      const drawPuff = (cx: number) => {
        ctx.save();
        ctx.translate(cx, y);
        ctx.scale(1, ry / rx);
        const grad = ctx.createRadialGradient(0, 0, 1, 0, 0, rx);
        grad.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
        grad.addColorStop(0.55, `rgba(235, 245, 255, ${alpha * 0.55})`);
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, rx, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      };

      drawPuff(x);
      if (x < rx) drawPuff(x + width);
      if (x > width - rx) drawPuff(x - width);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  return tex;
}

/**
 * Generates golden night-side city lights masked strictly onto LAND pixels
 * sampled directly from Earth's existing texture (zero lights in the ocean!).
 */
export function createEarthNightLightsTexture(earthTexture: THREE.Texture): THREE.CanvasTexture {
  const width = 512;
  const height = 256;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, width, height);

    const sampleCanvas = document.createElement('canvas');
    sampleCanvas.width = width;
    sampleCanvas.height = height;
    const sctx = sampleCanvas.getContext('2d', { willReadFrequently: true });

    let landData: Uint8ClampedArray | null = null;
    const img = earthTexture.image as CanvasImageSource | undefined;
    if (sctx && img) {
      try {
        sctx.drawImage(img, 0, 0, width, height);
        landData = sctx.getImageData(0, 0, width, height).data;
      } catch {
        landData = null;
      }
    }

    const rand = createRng(4049);
    const isLand = (x: number, y: number): boolean => {
      if (!landData) return false;
      const ix = Math.max(0, Math.min(width - 1, Math.floor(x)));
      const iy = Math.max(0, Math.min(height - 1, Math.floor(y)));
      const idx = (iy * width + ix) * 4;
      const r = landData[idx];
      const g = landData[idx + 1];
      const b = landData[idx + 2];
      // Exclude deep polar ice (very bright white/cyan) and blue oceans
      const isIce = r > 195 && g > 195 && b > 195;
      const isOcean = b > r + 14 && b > g + 4;
      return !isOcean && !isIce;
    };

    const drawCluster = (cx: number, cy: number, spread: number, dots: number) => {
      for (let k = 0; k < dots; k++) {
        const dx = (rand() - 0.5) * spread * (0.4 + rand());
        const dy = (rand() - 0.5) * spread * 0.7 * (0.4 + rand());
        const px = cx + dx;
        const py = cy + dy;
        if (!isLand(px, py)) continue;
        const r = 0.5 + rand() * 1.15;
        ctx.fillStyle = `rgba(255, ${188 + Math.round(rand() * 48)}, ${90 + Math.round(rand() * 45)}, ${0.42 + rand() * 0.55})`;
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    // Place golden urban clusters predominantly in habitable temperate/tropical latitudes
    if (landData) {
      for (let i = 0; i < 620; i++) {
        const x = rand() * width;
        const y = (0.16 + rand() * 0.66) * height;
        if (!isLand(x, y)) continue;
        drawCluster(x, y, 7 + rand() * 14, 4 + Math.floor(rand() * 9));
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Generates distinctive procedural textures for major outer-planet moons */
export function createMajorMoonTexture(moonId: string): THREE.CanvasTexture {
  if (moonId === 'moon') return createProceduralMoonTexture();

  const width = 256;
  const height = 128;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const rand = createRng(
      moonId === 'io' ? 11 : moonId === 'europa' ? 22 : moonId === 'ganymede' ? 33 : moonId === 'callisto' ? 44 : 55,
    );

    if (moonId === 'io') {
      // Volcanic sulfur-yellow & orange calderas
      ctx.fillStyle = '#d8c254';
      ctx.fillRect(0, 0, width, height);
      for (let i = 0; i < 45; i++) {
        const x = rand() * width;
        const y = rand() * height;
        const r = 6 + rand() * 20;
        const col = rand() > 0.45 ? 'rgba(205, 118, 38, 0.42)' : 'rgba(248, 240, 175, 0.35)';
        const grad = ctx.createRadialGradient(x, y, 1, x, y, r);
        grad.addColorStop(0, col);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let i = 0; i < 24; i++) {
        ctx.fillStyle = 'rgba(42, 34, 24, 0.72)';
        ctx.beginPath();
        ctx.arc(rand() * width, rand() * height, 1.4 + rand() * 3, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (moonId === 'europa') {
      // Icy white-blue crust crisscrossed by reddish-brown fractures (lineae)
      ctx.fillStyle = '#d8d5ce';
      ctx.fillRect(0, 0, width, height);
      ctx.strokeStyle = 'rgba(138, 92, 66, 0.45)';
      for (let i = 0; i < 42; i++) {
        ctx.lineWidth = 0.6 + rand() * 1.4;
        ctx.beginPath();
        ctx.moveTo(rand() * width, rand() * height);
        ctx.quadraticCurveTo(rand() * width, rand() * height, rand() * width, rand() * height);
        ctx.stroke();
      }
    } else if (moonId === 'ganymede') {
      // Grooved silicate grey-tan bands and dark patches
      ctx.fillStyle = '#9f9484';
      ctx.fillRect(0, 0, width, height);
      for (let i = 0; i < 36; i++) {
        const x = rand() * width;
        const y = rand() * height;
        const r = 8 + rand() * 24;
        const grad = ctx.createRadialGradient(x, y, 1, x, y, r);
        grad.addColorStop(0, rand() > 0.5 ? 'rgba(72,66,58,0.45)' : 'rgba(205,198,186,0.38)');
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (moonId === 'callisto') {
      // Dark ancient crust peppered with bright ice-excavated craters
      ctx.fillStyle = '#5c554c';
      ctx.fillRect(0, 0, width, height);
      for (let i = 0; i < 160; i++) {
        ctx.fillStyle = `rgba(218, 212, 200, ${0.18 + rand() * 0.42})`;
        ctx.beginPath();
        ctx.arc(rand() * width, rand() * height, 0.7 + rand() * 2.1, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Titan: smooth hazy orange-amber methane atmosphere
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, '#c6893e');
      grad.addColorStop(0.5, '#e2a957');
      grad.addColorStop(1, '#bd7f38');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
      for (let i = 0; i < 20; i++) {
        ctx.fillStyle = `rgba(244, 198, 122, ${0.08 + rand() * 0.12})`;
        ctx.fillRect(0, rand() * height, width, 4 + rand() * 10);
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
