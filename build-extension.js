import { build } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import zlib from 'zlib';

function createPNG(width, height) {
  const buffer = Buffer.alloc(height * (width * 4 + 1));
  let offset = 0;

  for (let y = 0; y < height; y++) {
    buffer[offset++] = 0;
    for (let x = 0; x < width; x++) {
      const factor = (x + y) / (width + height);
      const pr = Math.round(99 + (236 - 99) * factor);
      const pg = Math.round(102 + (72 - 102) * factor);
      const pb = Math.round(241 + (153 - 241) * factor);
      buffer[offset++] = pr;
      buffer[offset++] = pg;
      buffer[offset++] = pb;
      buffer[offset++] = 255;
    }
  }

  const compressed = zlib.deflateSync(buffer);

  const crcTable = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      if (c & 1) c = 0xedb88320 ^ (c >>> 1);
      else c = c >>> 1;
    }
    crcTable[n] = c;
  }

  function crc32(buf) {
    let crc = 0xffffffff;
    for (let i = 0; i < buf.length; i++) {
      crc = crcTable[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
    }
    return (crc ^ 0xffffffff) >>> 0;
  }

  function createChunk(type, data) {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length, 0);
    const typeBuf = Buffer.from(type, 'ascii');
    const crcBuf = Buffer.alloc(4);
    const crc = crc32(Buffer.concat([typeBuf, data]));
    crcBuf.writeUInt32BE(crc, 0);
    return Buffer.concat([len, typeBuf, data, crcBuf]);
  }

  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  return Buffer.concat([
    signature,
    createChunk('IHDR', ihdr),
    createChunk('IDAT', compressed),
    createChunk('IEND', Buffer.alloc(0)),
  ]);
}

function generateIcons(destDir) {
  fs.mkdirSync(destDir, { recursive: true });
  [16, 48, 128].forEach((size) => {
    fs.writeFileSync(path.join(destDir, `icon-${size}.png`), createPNG(size, size));
  });
}

async function buildExtension() {
  console.log('🚀 Building AlgoNudge Chrome Extension (Manifest V3)...');

  const outDir = path.resolve('dist-extension');
  if (fs.existsSync(outDir)) {
    fs.rmSync(outDir, { recursive: true, force: true });
  }
  fs.mkdirSync(outDir, { recursive: true });

  // 1. Build Popup UI
  console.log('📦 1/3 Building Extension Popup...');
  await build({
    publicDir: false,
    plugins: [react()],
    base: './',
    build: {
      outDir: path.join(outDir, 'popup'),
      emptyOutDir: false,
      rollupOptions: {
        input: path.resolve('src/popup/index.html'),
      },
    },
  });

  // Flatten popup HTML if nested inside src/popup
  const nestedPopupHtml = path.join(outDir, 'popup', 'src', 'popup', 'index.html');
  const targetPopupHtml = path.join(outDir, 'popup', 'index.html');
  if (fs.existsSync(nestedPopupHtml)) {
    let content = fs.readFileSync(nestedPopupHtml, 'utf8');
    // Adjust relative asset paths from ../../assets/ to ./assets/
    content = content.replace(/(href|src)="\.\.\/\.\.\/assets\//g, '$1="./assets/');
    content = content.replace(/(href|src)="\/assets\//g, '$1="./assets/');
    fs.writeFileSync(targetPopupHtml, content);
    // Remove redundant nested src/ directory inside popup
    fs.rmSync(path.join(outDir, 'popup', 'src'), { recursive: true, force: true });
  }

  // 2. Build Background Service Worker (ES module)
  console.log('📦 2/3 Building Background Service Worker...');
  await build({
    publicDir: false,
    build: {
      outDir: path.join(outDir, 'background'),
      emptyOutDir: false,
      lib: {
        entry: path.resolve('src/background/index.ts'),
        formats: ['es'],
        fileName: () => 'index.js',
      },
    },
  });

  // 3. Build Content Script (IIFE, self-contained for Codeforces & LeetCode)
  console.log('📦 3/3 Building Content Script & CSS...');
  await build({
    publicDir: false,
    plugins: [react()],
    define: {
      'process.env.NODE_ENV': JSON.stringify('production'),
    },
    build: {
      outDir: path.join(outDir, 'content'),
      emptyOutDir: false,
      rollupOptions: {
        input: path.resolve('src/content/index.tsx'),
        output: {
          format: 'iife',
          entryFileNames: 'index.js',
        },
      },
    },
  });

  // Generate Tailwind CSS for Content Script (isolated without global preflight)
  const { execSync } = await import('child_process');
  execSync('npx tailwindcss -i ./src/content.css -o ./dist-extension/content/style.css --minify', {
    stdio: 'inherit',
  });

  // 4. Generate icons and manifest.json in dist-extension root
  console.log('📋 Generating manifest.json and icons...');
  const iconsDest = path.join(outDir, 'icons');
  generateIcons(iconsDest);

  // Create final Manifest V3 file in dist-extension
  const manifest = {
    manifest_version: 3,
    name: "AlgoNudge — AI Problem Summarizer & Hints",
    version: "1.0.6",
    description: "In-page AI coach for competitive programming. Adds a Summarize & Progressive Hint button into Codeforces and LeetCode problem pages.",
    permissions: [
      "storage"
    ],
    host_permissions: [
      "https://generativelanguage.googleapis.com/*",
      "*://codeforces.com/*",
      "*://codeforces.net/*",
      "*://leetcode.com/*"
    ],
    action: {
      default_popup: "popup/index.html",
      default_icon: {
        "16": "icons/icon-16.png",
        "48": "icons/icon-48.png",
        "128": "icons/icon-128.png"
      }
    },
    icons: {
      "16": "icons/icon-16.png",
      "48": "icons/icon-48.png",
      "128": "icons/icon-128.png"
    },
    background: {
      service_worker: "background/index.js",
      type: "module"
    },
    content_scripts: [
      {
        matches: [
          "*://codeforces.com/problemset/problem/*",
          "*://codeforces.com/contest/*/problem/*",
          "*://codeforces.com/gym/*/problem/*",
          "*://codeforces.net/problemset/problem/*",
          "*://codeforces.net/contest/*/problem/*",
          "*://codeforces.net/gym/*/problem/*",
          "*://leetcode.com/problems/*"
        ],
        js: ["content/index.js"],
        css: ["content/style.css"],
        run_at: "document_idle"
      }
    ]
  };

  fs.writeFileSync(
    path.join(outDir, 'manifest.json'),
    JSON.stringify(manifest, null, 2)
  );

  console.log('✅ Extension build complete! Folder ready to load: dist-extension');
}

buildExtension().catch((err) => {
  console.error('Build failed:', err);
  process.exit(1);
});

