import * as THREE from "three";

const cache = new Map<string, THREE.CanvasTexture>();

function getOrCreate(key: string, builder: () => HTMLCanvasElement, repeatX = 1, repeatY = 1) {
  const existing = cache.get(key);
  if (existing) return existing;
  const canvas = builder();
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  cache.set(key, tex);
  return tex;
}

function getOrCreateLinear(key: string, builder: () => HTMLCanvasElement, repeatX = 1, repeatY = 1) {
  const existing = cache.get(key);
  if (existing) return existing;
  const canvas = builder();
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  cache.set(key, tex);
  return tex;
}

export function getWalnutWoodTextures(tintHex = "#795238") {
  const colorTex = getOrCreate(`walnut-color-${tintHex}`, () => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = tintHex;
    ctx.fillRect(0, 0, 512, 512);

    // Rich organic walnut grain bands
    for (let y = 0; y < 512; y += 2) {
      const wave = Math.sin(y * 0.045) * 14 + Math.cos(y * 0.015) * 26;
      const alpha = 0.05 + ((Math.sin(y * 0.17 + wave * 0.1) + 1) * 0.5) * 0.16;
      ctx.strokeStyle = y % 6 === 0 ? `rgba(34, 20, 12, ${alpha + 0.08})` : `rgba(201, 168, 132, ${alpha * 0.55})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x <= 512; x += 32) {
        const dy = Math.sin((x + wave) * 0.025) * 5;
        ctx.lineTo(x, y + dy);
      }
      ctx.stroke();
    }
    return c;
  }, 2, 2);

  const bumpTex = getOrCreateLinear("walnut-bump", () => {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 2) {
      const v = Math.floor(110 + Math.sin(y * 0.28) * 28);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(0, y, 256, 1.5);
    }
    return c;
  }, 2, 2);

  return { map: colorTex, bumpMap: bumpTex };
}

export function getFabricWeaveBump() {
  return getOrCreateLinear("fabric-weave-bump", () => {
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#7a7a7a";
    ctx.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 4) {
      for (let x = 0; x < 128; x += 4) {
        const alt = ((x + y) / 4) % 2 === 0;
        ctx.fillStyle = alt ? "#9e9e9e" : "#5c5c5c";
        ctx.fillRect(x, y, 3, 2);
        ctx.fillStyle = alt ? "#646464" : "#969696";
        ctx.fillRect(x + 1, y + 2, 2, 2);
      }
    }
    return c;
  }, 6, 6);
}

export function getLeatherGrainBump() {
  return getOrCreateLinear("leather-grain-bump", () => {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, 256, 256);
    let seed = 42;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
    for (let i = 0; i < 2400; i++) {
      const x = rand() * 256;
      const y = rand() * 256;
      const r = 1 + rand() * 2.4;
      const shade = Math.floor(105 + rand() * 55);
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    return c;
  }, 4, 4);
}

export function getCaneWeaveTexture() {
  return getOrCreate("cane-weave-tex", () => {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#3D2B1F";
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = "#D4C0A3";
    ctx.lineWidth = 5;
    const step = 24;
    for (let i = -256; i < 512; i += step) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + 256, 256);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(i + 256, 0);
      ctx.lineTo(i, 256);
      ctx.stroke();
    }
    ctx.strokeStyle = "#C1A988";
    ctx.lineWidth = 4;
    for (let i = 0; i <= 256; i += step) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 256);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(256, i);
      ctx.stroke();
    }
    return c;
  }, 3, 3);
}

export function getBookCoverTexture() {
  return getOrCreate("book-cover-wb-v1", () => {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 1400;
    const ctx = c.getContext("2d")!;

    // Warm Ivory linen hardcover
    ctx.fillStyle = "#F7F1E7";
    ctx.fillRect(0, 0, 1024, 1400);

    // Subtle woven paper grain
    ctx.strokeStyle = "rgba(167,154,136,0.08)";
    ctx.lineWidth = 1;
    for (let i = 0; i < 1400; i += 6) {
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(1024, i);
      ctx.stroke();
    }

    // Outer debossed architectural frame
    ctx.strokeStyle = "#C9B8A1";
    ctx.lineWidth = 3;
    ctx.strokeRect(72, 72, 880, 1256);
    ctx.strokeStyle = "rgba(121, 82, 56, 0.35)";
    ctx.lineWidth = 1.2;
    ctx.strokeRect(92, 92, 840, 1216);

    // Top edition caption
    ctx.fillStyle = "#777067";
    ctx.font = "500 22px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("ARCHITECTURAL SHOWROOM · VOLUME I", 512, 235);

    // Geometric WB Crest
    ctx.save();
    ctx.translate(512, 470);
    ctx.strokeStyle = "rgba(48, 36, 28, 0.25)";
    ctx.lineWidth = 3;
    ctx.strokeRect(-96, -96, 192, 192);

    // W stroke
    ctx.strokeStyle = "#30241C";
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(-66, -42);
    ctx.lineTo(-42, 44);
    ctx.lineTo(-14, -20);
    ctx.lineTo(14, 44);
    ctx.lineTo(38, -42);
    ctx.stroke();

    // B stroke in brand accent blue
    ctx.strokeStyle = "#164B9B";
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(18, -42);
    ctx.lineTo(54, -42);
    ctx.bezierCurveTo(78, -42, 78, -2, 50, -2);
    ctx.bezierCurveTo(82, -2, 82, 44, 52, 44);
    ctx.lineTo(18, 44);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(18, -2);
    ctx.lineTo(54, -2);
    ctx.stroke();
    ctx.restore();

    // Brand Title
    ctx.fillStyle = "#30241C";
    ctx.font = "500 58px Georgia, serif";
    ctx.fillText("ABSOLUTE", 512, 700);
    ctx.fillText("INTERIORS", 512, 772);

    // Divider line
    ctx.strokeStyle = "#795238";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(392, 825);
    ctx.lineTo(632, 825);
    ctx.stroke();

    // Subtitle
    ctx.fillStyle = "#777067";
    ctx.font = "400 24px Georgia, serif";
    ctx.fillText("DESIGNS THAT COME TO LIFE", 512, 882);

    ctx.fillStyle = "#A79A88";
    ctx.font = "400 18px sans-serif";
    ctx.fillText("BESPOKE FURNITURE & INTERIOR ARCHITECTURE", 512, 1185);

    return c;
  });
}

export interface PageSpreadSpec {
  pageNum: string;
  chapter: string;
  title: string;
  category: string;
  dimensions: string;
  materials: string[];
  swatches: string[];
  notes: string;
  sketchType: "chair" | "living" | "sideboard" | "sectional" | "lounge";
}

export function getBookPageTexture(spec: PageSpreadSpec, side: "left" | "right") {
  const key = `book-page-${spec.pageNum}-${side}`;
  return getOrCreate(key, () => {
    const c = document.createElement("canvas");
    c.width = 768;
    c.height = 1024;
    const ctx = c.getContext("2d")!;

    // Warm ivory paper
    ctx.fillStyle = "#F7F1E7";
    ctx.fillRect(0, 0, 768, 1024);

    // Subtle spine shadow gradient
    const grad =
      side === "right"
        ? ctx.createLinearGradient(0, 0, 72, 0)
        : ctx.createLinearGradient(696, 0, 768, 0);
    if (side === "right") {
      grad.addColorStop(0, "rgba(48,36,28,0.16)");
      grad.addColorStop(1, "rgba(48,36,28,0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 72, 1024);
    } else {
      grad.addColorStop(0, "rgba(48,36,28,0)");
      grad.addColorStop(1, "rgba(48,36,28,0.16)");
      ctx.fillStyle = grad;
      ctx.fillRect(696, 0, 72, 1024);
    }

    // Editorial border rules
    ctx.strokeStyle = "rgba(167, 154, 136, 0.45)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(48, 52, 672, 920);

    if (side === "left") {
      // Specifications & Material Swatches Page
      ctx.fillStyle = "#777067";
      ctx.font = "500 18px sans-serif";
      ctx.fillText(spec.chapter.toUpperCase(), 84, 112);

      ctx.fillStyle = "#30241C";
      ctx.font = "500 44px Georgia, serif";
      const words = spec.title.split(" ");
      let line = "";
      let y = 185;
      for (const w of words) {
        const test = line ? `${line} ${w}` : w;
        if (ctx.measureText(test).width > 560) {
          ctx.fillText(line, 84, y);
          y += 52;
          line = w;
        } else {
          line = test;
        }
      }
      if (line) ctx.fillText(line, 84, y);

      ctx.fillStyle = "#795238";
      ctx.font = "italic 22px Georgia, serif";
      ctx.fillText(spec.category, 84, y + 48);

      // Architectural line drawing box
      ctx.strokeStyle = "rgba(121, 82, 56, 0.35)";
      ctx.strokeRect(84, y + 84, 596, 230);
      ctx.strokeStyle = "#795238";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(140, y + 275);
      ctx.lineTo(620, y + 275);
      ctx.stroke();

      // Simple architectural blueprint silhouette
      ctx.strokeStyle = "#30241C";
      ctx.lineWidth = 2;
      if (spec.sketchType === "chair" || spec.sketchType === "lounge") {
        ctx.strokeRect(275, y + 145, 210, 110);
        ctx.beginPath();
        ctx.arc(380, y + 175, 85, Math.PI, 0);
        ctx.stroke();
      } else if (spec.sketchType === "sideboard") {
        ctx.strokeRect(195, y + 150, 370, 95);
        ctx.strokeRect(215, y + 166, 100, 62);
        ctx.strokeRect(445, y + 166, 100, 62);
      } else {
        ctx.strokeRect(175, y + 155, 410, 95);
        ctx.strokeRect(175, y + 155, 145, 120);
      }

      // Specs
      const specTop = y + 365;
      ctx.fillStyle = "#777067";
      ctx.font = "600 16px sans-serif";
      ctx.fillText("DIMENSIONS", 84, specTop);
      ctx.fillStyle = "#222222";
      ctx.font = "400 22px Georgia, serif";
      ctx.fillText(spec.dimensions, 84, specTop + 34);

      ctx.fillStyle = "#777067";
      ctx.font = "600 16px sans-serif";
      ctx.fillText("MATERIAL SPECIFICATION", 84, specTop + 92);
      ctx.fillStyle = "#222222";
      ctx.font = "400 20px Georgia, serif";
      spec.materials.slice(0, 3).forEach((m, i) => {
        ctx.fillText(`• ${m}`, 84, specTop + 128 + i * 32);
      });

      // Swatches
      ctx.fillStyle = "#777067";
      ctx.font = "600 16px sans-serif";
      ctx.fillText("CURATED SWATCHES", 84, specTop + 252);
      spec.swatches.forEach((hex, idx) => {
        ctx.fillStyle = hex;
        ctx.beginPath();
        ctx.arc(106 + idx * 62, specTop + 296, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#A79A88";
        ctx.lineWidth = 1.5;
        ctx.stroke();
      });

      // Page number
      ctx.fillStyle = "#777067";
      ctx.font = "400 18px Georgia, serif";
      ctx.fillText(`0${spec.pageNum}`, 84, 935);
    } else {
      // Right Page — Flat Printed Furniture Illustration Plate (origin of 3D emergence)
      ctx.fillStyle = "#777067";
      ctx.font = "500 16px sans-serif";
      ctx.fillText("PLATE " + spec.pageNum + " · PRINTED ILLUSTRATION", 84, 108);

      // Warm framed illustration mat
      ctx.fillStyle = "#EFE7DA";
      ctx.fillRect(88, 150, 592, 660);
      ctx.strokeStyle = "rgba(121, 82, 56, 0.25)";
      ctx.strokeRect(88, 150, 592, 660);

      // Printed architectural floor shadow
      ctx.fillStyle = "rgba(48, 36, 28, 0.09)";
      ctx.beginPath();
      ctx.ellipse(384, 610, 175, 40, 0, 0, Math.PI * 2);
      ctx.fill();

      // Flat printed furniture illustration matching the 3D piece
      ctx.save();
      ctx.translate(384, 490);
      if (spec.sketchType === "chair") {
        ctx.fillStyle = "#795238";
        ctx.beginPath();
        ctx.roundRect(-125, -110, 250, 195, 48);
        ctx.fill();
        ctx.fillStyle = "#DDD2C1";
        ctx.beginPath();
        ctx.roundRect(-96, -82, 192, 145, 30);
        ctx.fill();
        ctx.fillStyle = "#30241C";
        ctx.fillRect(-90, 82, 180, 18);
      } else if (spec.sketchType === "living") {
        ctx.fillStyle = "#E8DFD1";
        ctx.fillRect(-195, -55, 390, 210);
        ctx.fillStyle = "#C9B8A1";
        ctx.beginPath();
        ctx.roundRect(-170, -105, 340, 125, 46);
        ctx.fill();
        ctx.fillStyle = "#795238";
        ctx.beginPath();
        ctx.ellipse(0, 48, 72, 34, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#9E5B40";
        ctx.fillRect(-120, -68, 42, 32);
      } else if (spec.sketchType === "sideboard") {
        ctx.fillStyle = "#795238";
        ctx.fillRect(-195, -75, 390, 140);
        ctx.fillStyle = "#C9B8A1";
        ctx.fillRect(-175, -55, 112, 100);
        ctx.fillRect(63, -55, 112, 100);
        ctx.fillStyle = "#30241C";
        ctx.fillRect(-165, 65, 14, 48);
        ctx.fillRect(151, 65, 14, 48);
      } else if (spec.sketchType === "sectional") {
        ctx.fillStyle = "#62634B";
        ctx.beginPath();
        ctx.roundRect(-195, -65, 320, 105, 16);
        ctx.fill();
        ctx.beginPath();
        ctx.roundRect(-195, -65, 130, 195, 16);
        ctx.fill();
        ctx.fillStyle = "#795238";
        ctx.fillRect(128, -25, 76, 68);
      } else {
        ctx.fillStyle = "#EFE7DA";
        ctx.strokeStyle = "#C9B8A1";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, -10, 125, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#E8DFD1";
        ctx.beginPath();
        ctx.ellipse(0, 18, 92, 54, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      ctx.fillStyle = "#777067";
      ctx.font = "italic 20px Georgia, serif";
      ctx.fillText(spec.notes, 88, 862);

      ctx.textAlign = "right";
      ctx.fillText(`0${Number(spec.pageNum) + 1}`, 684, 935);
    }

    return c;
  });
}
