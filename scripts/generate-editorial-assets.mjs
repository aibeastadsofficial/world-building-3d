import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const outProducts = path.join(root, "public", "images", "products");
const outServices = path.join(root, "public", "images", "services");
const outProjects = path.join(root, "public", "images", "projects");

fs.mkdirSync(outProducts, { recursive: true });
fs.mkdirSync(outServices, { recursive: true });
fs.mkdirSync(outProjects, { recursive: true });

function architecturalCard({
  title,
  subtitle,
  accent = "#795238",
  bg = "#F7F1E7",
  secondary = "#C9B8A1",
  figureSvg,
  badge = "WB · ABSOLUTE INTERIORS",
}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900" width="1200" height="900">
  <defs>
    <linearGradient id="sun" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#FFFDF8" stop-opacity="0.9"/>
      <stop offset="55%" stop-color="${bg}" stop-opacity="1"/>
      <stop offset="100%" stop-color="#E8DFD1" stop-opacity="1"/>
    </linearGradient>
    <linearGradient id="walnut" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#5B3B26"/>
      <stop offset="50%" stop-color="#795238"/>
      <stop offset="100%" stop-color="#4A301F"/>
    </linearGradient>
    <filter id="softShadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="22" stdDeviation="20" flood-color="#30241C" flood-opacity="0.16"/>
    </filter>
  </defs>
  <rect width="1200" height="900" fill="url(#sun)"/>
  <!-- Architectural daylight beams -->
  <polygon points="0,0 440,0 780,900 180,900" fill="#FFFDF8" opacity="0.34"/>
  <!-- Fine drafting grid -->
  <g stroke="#A79A88" stroke-opacity="0.18" stroke-width="1">
    <line x1="80" y1="80" x2="1120" y2="80"/>
    <line x1="80" y1="820" x2="1120" y2="820"/>
    <line x1="80" y1="80" x2="80" y2="820"/>
    <line x1="1120" y1="80" x2="1120" y2="820"/>
    <line x1="600" y1="80" x2="600" y2="820" stroke-dasharray="4 6"/>
  </g>
  <!-- Editorial Floor Line -->
  <rect x="130" y="690" width="940" height="2" fill="#A79A88" opacity="0.45"/>
  <!-- Main Illustration -->
  <g filter="url(#softShadow)">
    ${figureSvg({ accent, secondary })}
  </g>
  <!-- Header Metadata -->
  <text x="115" y="135" font-family="Georgia, serif" font-size="16" letter-spacing="4" fill="#777067">${badge}</text>
  <text x="115" y="762" font-family="Georgia, serif" font-size="36" fill="#222222">${title}</text>
  <text x="115" y="796" font-family="Arial, sans-serif" font-size="17" letter-spacing="1.5" fill="#777067">${subtitle}</text>
</svg>`;
}

const products = {
  "accent-chair.svg": architecturalCard({
    title: "Atelier Curved Accent Chair",
    subtitle: "WOVEN TWEED · STEAM-BENT WALNUT SHELL",
    accent: "#DDD2C1",
    figureSvg: () => `
      <ellipse cx="600" cy="655" rx="190" ry="26" fill="#30241C" opacity="0.18"/>
      <rect x="445" y="575" width="310" height="26" rx="6" fill="#30241C"/>
      <path d="M405,360 C405,270 795,270 795,360 L775,555 C775,585 425,585 425,555 Z" fill="url(#walnut)"/>
      <path d="M445,355 C445,295 755,295 755,355 L742,515 L458,515 Z" fill="#DDD2C1"/>
      <rect x="445" y="485" width="310" height="72" rx="22" fill="#E8DFD1" stroke="#A79A88" stroke-width="2"/>
      <path d="M465,372 C530,355 670,355 735,372" stroke="#A79A88" stroke-width="2" fill="none" stroke-dasharray="6 5"/>
    `,
  }),
  "living-room.svg": architecturalCard({
    title: "Solaris Luxury Living Room",
    subtitle: "CURVED SECTIONAL · WALNUT TABLES · BRASS LAMP",
    figureSvg: () => `
      <rect x="270" y="545" width="660" height="120" rx="24" fill="#DDD2C1" stroke="#A79A88" stroke-width="2"/>
      <path d="M310,455 C360,340 840,340 890,455 L890,545 L310,545 Z" fill="#E8DFD1" stroke="#C9B8A1" stroke-width="2"/>
      <rect x="360" y="425" width="76" height="58" rx="12" fill="#9E5B40"/>
      <rect x="765" y="425" width="76" height="58" rx="12" fill="#F7F1E7" stroke="#C9B8A1" stroke-width="2"/>
      <ellipse cx="600" cy="575" rx="115" ry="38" fill="url(#walnut)"/>
      <ellipse cx="730" cy="595" rx="70" ry="26" fill="#5B3B26"/>
      <rect x="235" y="250" width="8" height="310" fill="#B89758"/>
      <ellipse cx="239" cy="245" rx="52" ry="26" fill="#F7F1E7" stroke="#B89758" stroke-width="2"/>
    `,
  }),
  "walnut-sideboard.svg": architecturalCard({
    title: "Verona Walnut & Cane Sideboard",
    subtitle: "AMERICAN WALNUT · VIENNESE CANE PANELS",
    figureSvg: () => `
      <rect x="290" y="575" width="18" height="80" fill="#30241C"/>
      <rect x="892" y="575" width="18" height="80" fill="#30241C"/>
      <rect x="260" y="340" width="680" height="238" rx="8" fill="url(#walnut)"/>
      <rect x="285" y="365" width="185" height="188" fill="#C9B8A1" stroke="#5B3B26" stroke-width="4"/>
      <rect x="730" y="365" width="185" height="188" fill="#C9B8A1" stroke="#5B3B26" stroke-width="4"/>
      <rect x="492" y="365" width="216" height="88" fill="#6B472F" stroke="#4A301F" stroke-width="2"/>
      <rect x="492" y="465" width="216" height="88" fill="#6B472F" stroke="#4A301F" stroke-width="2"/>
      <rect x="575" y="405" width="50" height="6" rx="3" fill="#B89758"/>
      <rect x="575" y="505" width="50" height="6" rx="3" fill="#B89758"/>
      <circle cx="452" cy="460" r="6" fill="#B89758"/>
      <circle cx="748" cy="460" r="6" fill="#B89758"/>
    `,
  }),
  "olive-sectional.svg": architecturalCard({
    title: "Olivia Olive Leather Sectional",
    subtitle: "FULL-GRAIN OLIVE LEATHER · INTEGRATED WALNUT DECK",
    figureSvg: () => `
      <rect x="240" y="430" width="560" height="160" rx="18" fill="#62634B"/>
      <rect x="240" y="355" width="560" height="85" rx="14" fill="#52533E"/>
      <rect x="240" y="430" width="220" height="225" rx="18" fill="#62634B" stroke="#4A4B38" stroke-width="2"/>
      <rect x="805" y="490" width="150" height="100" rx="8" fill="url(#walnut)"/>
      <rect x="270" y="400" width="120" height="65" rx="10" fill="#707257"/>
      <rect x="415" y="400" width="120" height="65" rx="10" fill="#707257"/>
      <rect x="560" y="400" width="120" height="65" rx="10" fill="#707257"/>
    `,
  }),
  "lounge-chair.svg": architecturalCard({
    title: "Kanso Sculptural Lounge Chair",
    subtitle: "HANDWOVEN BOUCLÉ · LOW-PROFILE RING BASE",
    figureSvg: () => `
      <ellipse cx="600" cy="610" rx="145" ry="20" fill="#30241C"/>
      <path d="M395,380 C395,245 805,245 805,380 C805,535 760,595 600,595 C440,595 395,535 395,380 Z" fill="#EFE7DA" stroke="#C9B8A1" stroke-width="3"/>
      <ellipse cx="600" cy="495" rx="155" ry="62" fill="#E8DFD1" stroke="#C9B8A1" stroke-width="2"/>
    `,
  }),
  "coffee-table.svg": architecturalCard({
    title: "Siena Walnut & Marble Coffee Table",
    subtitle: "CALACATTA MARBLE TOP · FLUTED WALNUT DRUM",
    figureSvg: () => `
      <rect x="430" y="425" width="340" height="175" rx="12" fill="url(#walnut)"/>
      <ellipse cx="600" cy="425" rx="270" ry="64" fill="#EFE9DF" stroke="#C9B8A1" stroke-width="3"/>
      <path d="M400,415 Q520,395 640,435 T790,418" stroke="#A79A88" stroke-width="2" fill="none" opacity="0.5"/>
    `,
  }),
  "dining-table.svg": architecturalCard({
    title: "Monolith Walnut Dining Table",
    subtitle: "SOLID TIMBER PLANKS · SCULPTURAL MONOLITH PIERS",
    figureSvg: () => `
      <rect x="330" y="405" width="95" height="225" rx="8" fill="#5B3B26"/>
      <rect x="775" y="405" width="95" height="225" rx="8" fill="#5B3B26"/>
      <rect x="210" y="365" width="780" height="44" rx="8" fill="url(#walnut)"/>
    `,
  }),
  "cabinet.svg": architecturalCard({
    title: "Atelier Tall Cane & Walnut Cabinet",
    subtitle: "ELEVATED STORAGE · HAND-TENSIONED CANE DOORS",
    figureSvg: () => `
      <rect x="430" y="210" width="340" height="390" rx="8" fill="url(#walnut)"/>
      <rect x="455" y="235" width="135" height="340" fill="#C9B8A1" stroke="#5B3B26" stroke-width="3"/>
      <rect x="610" y="235" width="135" height="340" fill="#C9B8A1" stroke="#5B3B26" stroke-width="3"/>
      <rect x="460" y="600" width="18" height="55" fill="#30241C"/>
      <rect x="722" y="600" width="18" height="55" fill="#30241C"/>
    `,
  }),
  "bed.svg": architecturalCard({
    title: "Serene Upholstered Platform Bed",
    subtitle: "BELGIAN LINEN HEADBOARD · FLOATING WALNUT PLINTH",
    figureSvg: () => `
      <rect x="275" y="280" width="650" height="240" rx="18" fill="#E8DFD1" stroke="#C9B8A1" stroke-width="3"/>
      <rect x="315" y="425" width="570" height="150" rx="14" fill="#F7F1E7" stroke="#C9B8A1" stroke-width="2"/>
      <rect x="290" y="545" width="620" height="48" rx="6" fill="url(#walnut)"/>
    `,
  }),
  "wardrobe.svg": architecturalCard({
    title: "Aurelia Fluted & Walnut Wardrobe",
    subtitle: "MATTE BRONZE FRAME · ARCHITECTURAL PIVOT DOORS",
    figureSvg: () => `
      <rect x="320" y="185" width="560" height="460" rx="6" fill="#30241C"/>
      <rect x="338" y="203" width="170" height="424" fill="url(#walnut)"/>
      <rect x="515" y="203" width="170" height="424" fill="#A79A88"/>
      <rect x="692" y="203" width="170" height="424" fill="url(#walnut)"/>
    `,
  }),
  "floor-lamp.svg": architecturalCard({
    title: "Lumiere Brass & Linen Floor Lamp",
    subtitle: "BRUSHED BRASS COLUMN · CALACATTA MARBLE BASE",
    figureSvg: () => `
      <ellipse cx="600" cy="635" rx="95" ry="22" fill="#EFE9DF" stroke="#C9B8A1" stroke-width="2"/>
      <rect x="594" y="305" width="12" height="330" fill="#B89758"/>
      <polygon points="510,315 690,315 660,205 540,205" fill="#F7F1E7" stroke="#C9B8A1" stroke-width="2"/>
    `,
  }),
  "decor-vessels.svg": architecturalCard({
    title: "Terra Ceramic & Stone Vessel Trio",
    subtitle: "MATTE STONEWARE · HONED TRAVERTINE",
    figureSvg: () => `
      <ellipse cx="440" cy="545" rx="68" ry="110" fill="#E8DFD1" stroke="#A79A88" stroke-width="2"/>
      <ellipse cx="600" cy="495" rx="85" ry="155" fill="#62634B"/>
      <ellipse cx="760" cy="560" rx="58" ry="88" fill="#C9B8A1"/>
    `,
  }),
};

for (const [name, svg] of Object.entries(products)) {
  fs.writeFileSync(path.join(outProducts, name), svg, "utf8");
}

const serviceNames = [
  ["residential.svg", "Residential Interior Design", "WHOLE-HOME ARCHITECTURE"],
  ["living-room.svg", "Luxury Living Room Design", "TAILORED SALON CURATION"],
  ["kitchen.svg", "Modular Kitchen Design", "ARCHITECTURAL JOINERY & STONE"],
  ["bedroom.svg", "Bedroom Interiors", "SERENE ACOUSTIC SANCTUARIES"],
  ["commercial.svg", "Commercial Interior Design", "BRAND SPATIAL IDENTITY"],
  ["office.svg", "Office Interiors", "EXECUTIVE WORKSPACES"],
  ["custom-furniture.svg", "Custom Furniture", "BESPOKE PROPORTION & CRAFT"],
  ["turnkey.svg", "Turnkey Interior Solutions", "CONCEPT TO HANDOVER"],
  ["space-planning.svg", "Space Planning", "CIRCULATION & DAYLIGHT"],
  ["styling.svg", "Interior Styling", "TEXTILES, LIGHT & OBJECTS"],
];

for (const [file, title, subtitle] of serviceNames) {
  const svg = architecturalCard({
    title,
    subtitle,
    badge: "SERVICE · ABSOLUTE INTERIORS",
    figureSvg: () => `
      <rect x="240" y="210" width="720" height="420" fill="#F2EBDD" stroke="#795238" stroke-width="2"/>
      <rect x="280" y="250" width="280" height="340" fill="#E8DFD1" stroke="#A79A88" stroke-width="1.5"/>
      <rect x="595" y="250" width="325" height="190" fill="url(#walnut)" opacity="0.88"/>
      <rect x="595" y="465" width="325" height="125" fill="#62634B" opacity="0.85"/>
      <circle cx="420" cy="420" r="78" fill="#C9B8A1" opacity="0.65"/>
    `,
  });
  fs.writeFileSync(path.join(outServices, file), svg, "utf8");
}

const projectFiles = [
  ["apartment-before.svg", "Before — Raw Concrete Shell", "DEMONSTRATION PRE-INTERIOR STATE", "#A79A88", "#D8D2C8"],
  ["apartment-after.svg", "Ivory Pavilion Residence", "DEMONSTRATION CONCEPT · PENTHOUSE", "#795238", "#F7F1E7"],
  ["villa-before.svg", "Before — Unfinished Courtyard Wing", "DEMONSTRATION PRE-INTERIOR STATE", "#A79A88", "#D8D2C8"],
  ["villa-after.svg", "Solstice Courtyard Villa", "DEMONSTRATION CONCEPT · MODERN VILLA", "#62634B", "#F2EBDD"],
  ["living-before.svg", "Before — Bare Living Volume", "DEMONSTRATION PRE-INTERIOR STATE", "#A79A88", "#D8D2C8"],
  ["living-after.svg", "Atelier Salon Living Room", "DEMONSTRATION CONCEPT · LIVING ROOM", "#795238", "#F7F1E7"],
  ["bedroom-before.svg", "Before — Raw Suite Partition", "DEMONSTRATION PRE-INTERIOR STATE", "#A79A88", "#D8D2C8"],
  ["bedroom-after.svg", "Kanso Master Suite", "DEMONSTRATION CONCEPT · BEDROOM", "#C9B8A1", "#F7F1E7"],
  ["kitchen-before.svg", "Before — MEP & Plumbing Rough-In", "DEMONSTRATION PRE-INTERIOR STATE", "#A79A88", "#D8D2C8"],
  ["kitchen-after.svg", "Monolith Stone & Walnut Kitchen", "DEMONSTRATION CONCEPT · KITCHEN", "#795238", "#EFE9DF"],
  ["office-before.svg", "Before — Open Core Slab", "DEMONSTRATION PRE-INTERIOR STATE", "#A79A88", "#D8D2C8"],
  ["office-after.svg", "Veritas Executive Suite", "DEMONSTRATION CONCEPT · CORPORATE", "#30241C", "#E8DFD1"],
  ["commercial-before.svg", "Before — Bare Retail Shell", "DEMONSTRATION PRE-INTERIOR STATE", "#A79A88", "#D8D2C8"],
  ["commercial-after.svg", "Maison Material Gallery", "DEMONSTRATION CONCEPT · COMMERCIAL", "#795238", "#F7F1E7"],
];

for (const [file, title, subtitle, accent, bg] of projectFiles) {
  const isBefore = file.includes("-before");
  const svg = architecturalCard({
    title,
    subtitle,
    bg,
    accent,
    badge: isBefore ? "PRE-INTERIOR SHELL · DEMO" : "AFTER TRANSFORMATION · DEMO",
    figureSvg: () =>
      isBefore
        ? `
      <rect x="200" y="200" width="800" height="450" fill="#DCD6CC" stroke="#8C857B" stroke-width="2"/>
      <line x1="200" y1="200" x2="360" y2="300" stroke="#8C857B" stroke-width="2"/>
      <line x1="1000" y1="200" x2="840" y2="300" stroke="#8C857B" stroke-width="2"/>
      <rect x="360" y="300" width="480" height="260" fill="#CECAC2" stroke="#8C857B" stroke-width="2"/>
      <text x="600" y="438" text-anchor="middle" font-family="monospace" font-size="22" fill="#777067">RAW ARCHITECTURAL SHELL</text>
    `
        : `
      <rect x="200" y="200" width="800" height="450" fill="#F2EBDD" stroke="#795238" stroke-width="2"/>
      <rect x="240" y="220" width="160" height="390" fill="#FFFDF8" opacity="0.72"/>
      <rect x="440" y="260" width="480" height="170" fill="${accent}" opacity="0.88"/>
      <rect x="340" y="470" width="520" height="115" rx="18" fill="#E8DFD1" stroke="#C9B8A1" stroke-width="2"/>
      <ellipse cx="600" cy="595" rx="150" ry="30" fill="#795238"/>
    `,
  });
  fs.writeFileSync(path.join(outProjects, file), svg, "utf8");
}

// Floorplan SVGs
const floorplan = (label) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" width="1200" height="800">
  <rect width="1200" height="800" fill="#F7F1E7"/>
  <g stroke="#795238" stroke-width="4" fill="none">
    <rect x="140" y="110" width="920" height="580"/>
    <line x1="560" y1="110" x2="560" y2="450"/>
    <line x1="140" y1="450" x2="720" y2="450"/>
    <line x1="760" y1="450" x2="1060" y2="450"/>
  </g>
  <g stroke="#A79A88" stroke-width="2" fill="#E8DFD1" opacity="0.85">
    <rect x="200" y="170" width="290" height="140" rx="14"/>
    <circle cx="345" cy="365" r="45"/>
    <rect x="640" y="170" width="320" height="110" rx="8"/>
    <rect x="640" y="510" width="280" height="120" rx="10"/>
  </g>
  <text x="140" y="750" font-family="Georgia, serif" font-size="22" fill="#30241C">${label} — CONCEPTUAL FLOOR PLAN (NOT FOR CONSTRUCTION)</text>
</svg>`;

fs.writeFileSync(path.join(outProjects, "floorplan-apartment.svg"), floorplan("IVORY PAVILION RESIDENCE"), "utf8");
fs.writeFileSync(path.join(outProjects, "floorplan-villa.svg"), floorplan("SOLSTICE COURTYARD VILLA"), "utf8");
console.log("Generated editorial SVG assets.");
