'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { rngFromSeed } from '../../lib/seed';

type Gender = 'male' | 'female';

type Props = {
  seed: string;          // e.g. email+gender
  gender: Gender;
  size?: number;         // final PNG size (px), default 1024
};

export default function PixelRetro({ seed, gender, size = 1024 }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [roll, setRoll] = useState(0);
  const [downloading, setDownloading] = useState(false);

  // Palettes per gender (retro-friendly)
  const palette = useMemo(() => {
    if (gender === 'female') {
      return [
        '#0c0c0c', // outline
        '#ff99c8', '#c1fba4', '#b28dff', '#ffd6a5', '#99e1ff', '#f1c0e8',
      ];
    }
    return [
        '#0c0c0c', // outline
        '#8ecae6', '#ffd166', '#ef476f', '#06d6a0', '#bdb2ff', '#ffadad',
    ];
  }, [gender]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Low-res grid → scale up with nearest-neighbor
    const GRID = 13;        // odd for a centered symmetry
    const PIX = 1;          // base pixel size for the tiny canvas
    const lowW = GRID, lowH = GRID;

    // 1) Draw into a tiny offscreen canvas
    const off = document.createElement('canvas');
    off.width = lowW;
    off.height = lowH;
    const octx = off.getContext('2d', { willReadFrequently: true })!;
    const rand = rngFromSeed(`${seed}|${roll}`);

    // Retro background (light off-white or dark)
    const bg = rand() < 0.5 ? '#0b0e14' : '#f6f7fb';
    octx.fillStyle = bg;
    octx.fillRect(0, 0, lowW, lowH);

    // 2) Choose a foreground & accent color from palette
    const outline = palette[0];
    const fg = palette[1 + Math.floor(rand() * (palette.length - 1))];
    let accent = palette[1 + Math.floor(rand() * (palette.length - 1))];
    if (accent === fg) accent = palette[1 + ((palette.indexOf(fg) + 2) % (palette.length - 1))];

    // 3) Build a symmetric bitmap
    //    - Fill left half randomly
    //    - Mirror to right half
    //    - Add a border/outline pass
    const half = Math.ceil(GRID / 2);
    const pixels: string[][] = Array.from({ length: GRID }, () => Array(GRID).fill(''));
    for (let y = 0; y < GRID; y++) {
      for (let x = 0; x < half; x++) {
        const r = rand();
        // Sparse rules: background, fg, or accent
        const color =
          r < 0.60 ? '' :         // empty (bg)
          r < 0.92 ? fg :         // main color
                     accent;      // accent pops
        pixels[y][x] = color;
        pixels[y][GRID - 1 - x] = color; // mirror horizontally
      }
    }

    // 4) Optionally ensure a strong center anchor
    if (rand() < 0.8) {
      const mid = Math.floor(GRID / 2);
      if (!pixels[mid][mid]) pixels[mid][mid] = fg;
    }

    // 5) Draw the tiny grid
    for (let y = 0; y < GRID; y++) {
      for (let x = 0; x < GRID; x++) {
        const c = pixels[y][x];
        if (c) {
          octx.fillStyle = c;
          octx.fillRect(x * PIX, y * PIX, PIX, PIX);
        }
      }
    }

    // 6) Outline pass: draw dark stroke around colored pixels for retro vibe
    const img = octx.getImageData(0, 0, lowW, lowH);
    const get = (xx: number, yy: number) => {
      if (xx < 0 || yy < 0 || xx >= lowW || yy >= lowH) return 0;
      const i = (yy * lowW + xx) * 4;
      return img.data[i + 3]; // alpha
    };
    octx.fillStyle = outline;
    for (let y = 0; y < lowH; y++) {
      for (let x = 0; x < lowW; x++) {
        const a = get(x, y);
        if (!a) continue; // only outline colored pixels
        // If any neighbor is empty, draw an outline pixel at that neighbor edge
        if (!get(x - 1, y)) octx.fillRect(x - 1, y, 1, 1);
        if (!get(x + 1, y)) octx.fillRect(x + 1, y, 1, 1);
        if (!get(x, y - 1)) octx.fillRect(x, y - 1, 1, 1);
        if (!get(x, y + 1)) octx.fillRect(x, y + 1, 1, 1);
      }
    }

    // 7) Scale up to final canvas with nearest-neighbor
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, size, size);
    ctx.drawImage(off, 0, 0, off.width, off.height, 0, 0, size, size);
  }, [seed, gender, size, palette, roll]);

  const download = () => {
    if (!canvasRef.current) return;
    setDownloading(true);
    const link = document.createElement('a');
    link.href = canvasRef.current.toDataURL('image/png');
    link.download = 'retro-pfp.png';
    link.click();
    setTimeout(() => setDownloading(false), 300);
  };

  return (
    <div style={{ textAlign: 'center' }}>
      <canvas
        ref={canvasRef}
        style={{
          width: Math.min(360, size),
          height: Math.min(360, size),
          imageRendering: 'pixelated',
          borderRadius: 12,
          border: '1px solid #e3e3e3',
          boxShadow: '0 6px 24px rgba(0,0,0,0.06)'
        }}
      />
      <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 14 }}>
        <button onClick={download} disabled={downloading}>
          {downloading ? 'Preparing…' : 'Download PNG'}
        </button>
        <button onClick={() => setRoll(r => r + 1)}>Re-roll</button>
      </div>
    </div>
  );
}