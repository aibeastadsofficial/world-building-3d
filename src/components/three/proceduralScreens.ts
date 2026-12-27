import * as THREE from "three";

export type ScreenKind =
  | "agency-web"
  | "ecommerce"
  | "marketing"
  | "seo"
  | "social"
  | "portfolio";

export function createScreenTexture(
  kind: ScreenKind,
  options?: { title?: string; subtitle?: string; accent?: string }
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 640;
  const ctx = canvas.getContext("2d");

  const accent = options?.accent || "#2563FF";

  if (ctx) {
    // Base deep navy canvas
    const grad = ctx.createLinearGradient(0, 0, 1024, 640);
    grad.addColorStop(0, "#050507");
    grad.addColorStop(0.5, "#080F20");
    grad.addColorStop(1, "#0B1633");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 640);

    // Subtle grid
    ctx.strokeStyle = "rgba(192, 199, 209, 0.06)";
    ctx.lineWidth = 1;
    for (let x = 0; x < 1024; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 640);
      ctx.stroke();
    }
    for (let y = 0; y < 640; y += 48) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(1024, y);
      ctx.stroke();
    }

    // Top browser bar
    ctx.fillStyle = "rgba(255,255,255,0.06)";
    ctx.fillRect(0, 0, 1024, 46);
    ["#FF5F56", "#FFBD2E", "#27C93F"].forEach((c, idx) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(28 + idx * 22, 23, 6, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.fillStyle = "rgba(255,255,255,0.75)";
    ctx.font = "600 14px system-ui, sans-serif";
    ctx.fillText("WORLD BUILDERS // DIGITAL ARCHITECTURE", 110, 28);

    // Ambient glow
    const glow = ctx.createRadialGradient(740, 220, 20, 740, 220, 320);
    glow.addColorStop(0, `${accent}55`);
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 1024, 640);

    if (kind === "agency-web" || kind === "portfolio") {
      ctx.fillStyle = "#00D9FF";
      ctx.font = "600 15px monospace";
      ctx.fillText(kind === "portfolio" ? "CONCEPT DEMONSTRATION" : "INTERACTIVE 3D WEB", 64, 120);

      ctx.fillStyle = "#FFFFFF";
      ctx.font = "700 44px system-ui, sans-serif";
      ctx.fillText(options?.title || "Digital Worlds Engineered", 64, 180);

      ctx.fillStyle = "#9299A8";
      ctx.font = "400 22px system-ui, sans-serif";
      ctx.fillText(
        options?.subtitle || "Next.js App Router • WebGL • Responsive Architecture",
        64,
        226
      );

      // Bento UI blocks
      const cards = [
        { x: 64, y: 290, w: 280, h: 260, label: "3D Spatial Stage" },
        { x: 372, y: 290, w: 280, h: 260, label: "Design System" },
        { x: 680, y: 290, w: 280, h: 260, label: "Core Web Vitals" },
      ];
      cards.forEach((c, i) => {
        ctx.fillStyle = "rgba(255,255,255,0.04)";
        ctx.strokeStyle = i === 0 ? "#00D9FF" : "rgba(192,199,209,0.18)";
        ctx.lineWidth = 2;
        ctx.fillRect(c.x, c.y, c.w, c.h);
        ctx.strokeRect(c.x, c.y, c.w, c.h);
        ctx.fillStyle = "#FFFFFF";
        ctx.font = "600 20px system-ui, sans-serif";
        ctx.fillText(c.label, c.x + 24, c.y + 46);

        ctx.fillStyle = accent;
        ctx.fillRect(c.x + 24, c.y + 80, 120, 8);
        ctx.fillStyle = "rgba(192,199,209,0.28)";
        ctx.fillRect(c.x + 24, c.y + 110, 210, 8);
        ctx.fillRect(c.x + 24, c.y + 132, 170, 8);
      });
    } else if (kind === "ecommerce") {
      ctx.fillStyle = "#00D9FF";
      ctx.font = "600 15px monospace";
      ctx.fillText("E-COMMERCE ARCHITECTURE", 64, 118);
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "700 42px system-ui, sans-serif";
      ctx.fillText("Spatial Online Storefront", 64, 172);

      // Product showcase cards + cart drawer
      for (let i = 0; i < 3; i++) {
        const x = 64 + i * 215;
        ctx.fillStyle = "rgba(255,255,255,0.05)";
        ctx.strokeStyle = "rgba(0,217,255,0.28)";
        ctx.fillRect(x, 220, 195, 320);
        ctx.strokeRect(x, 220, 195, 320);
        ctx.fillStyle = i === 1 ? "#7C3AED" : "#2563FF";
        ctx.beginPath();
        ctx.arc(x + 97, 320, 44, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#FFFFFF";
        ctx.font = "600 17px system-ui, sans-serif";
        ctx.fillText(`Edition 0${i + 1}`, x + 22, 420);
        ctx.fillStyle = "#00D9FF";
        ctx.fillText("Add to Bag ->", x + 22, 465);
      }

      // Cart summary
      ctx.fillStyle = "rgba(37,99,255,0.14)";
      ctx.strokeStyle = "#2563FF";
      ctx.fillRect(720, 220, 240, 320);
      ctx.strokeRect(720, 220, 240, 320);
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "700 22px system-ui, sans-serif";
      ctx.fillText("Checkout Ready", 744, 270);
      ctx.fillStyle = "#9299A8";
      ctx.font = "400 16px system-ui, sans-serif";
      ctx.fillText("Payment Gateways", 744, 320);
      ctx.fillText("Inventory Sync", 744, 355);
      ctx.fillText("Order Tracking", 744, 390);
      ctx.fillStyle = "#2563FF";
      ctx.fillRect(744, 460, 192, 44);
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "600 16px system-ui, sans-serif";
      ctx.fillText("Complete Order", 778, 488);
    } else if (kind === "marketing") {
      ctx.fillStyle = "#00D9FF";
      ctx.font = "600 15px monospace";
      ctx.fillText("DEMONSTRATION DATA // CAMPAIGN COMMAND", 64, 118);
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "700 40px system-ui, sans-serif";
      ctx.fillText("Omnichannel Growth Matrix", 64, 172);

      // Bar chart demonstration
      const bars = [120, 185, 160, 240, 290, 265, 340];
      bars.forEach((h, i) => {
        const bx = 80 + i * 74;
        const by = 520 - h;
        const bg = ctx.createLinearGradient(0, by, 0, 520);
        bg.addColorStop(0, "#00D9FF");
        bg.addColorStop(1, "#2563FF");
        ctx.fillStyle = bg;
        ctx.fillRect(bx, by, 44, h);
      });

      ctx.fillStyle = "rgba(124,58,237,0.18)";
      ctx.strokeStyle = "#7C3AED";
      ctx.fillRect(630, 220, 330, 300);
      ctx.strokeRect(630, 220, 330, 300);
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "600 20px system-ui, sans-serif";
      ctx.fillText("Active Channels (Demo)", 656, 268);
      ["Google Search & Shopping", "Meta Reels & Feed", "Audience Retargeting", "CRM Attribution"].forEach(
        (ch, idx) => {
          ctx.fillStyle = "#00D9FF";
          ctx.beginPath();
          ctx.arc(664, 320 + idx * 46, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#C0C7D1";
          ctx.font = "400 17px system-ui, sans-serif";
          ctx.fillText(ch, 682, 326 + idx * 46);
        }
      );
    } else if (kind === "seo") {
      ctx.fillStyle = "#00D9FF";
      ctx.font = "600 15px monospace";
      ctx.fillText("TECHNICAL SEO & SEARCH ARCHITECTURE", 64, 118);
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "700 40px system-ui, sans-serif";
      ctx.fillText("Be Found. Be Seen. Be Chosen.", 64, 172);

      // Search bar
      ctx.fillStyle = "rgba(255,255,255,0.08)";
      ctx.strokeStyle = "#00D9FF";
      ctx.fillRect(64, 215, 896, 62);
      ctx.strokeRect(64, 215, 896, 62);
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "500 22px system-ui, sans-serif";
      ctx.fillText("world builders // semantic structure & search intent", 92, 253);

      // Curve line
      ctx.strokeStyle = "#00D9FF";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(80, 520);
      ctx.bezierCurveTo(280, 490, 480, 390, 920, 310);
      ctx.stroke();

      ["Schema.org JSON-LD", "Core Web Vitals", "Canonical Architecture", "Local Discovery"].forEach(
        (tag, i) => {
          ctx.fillStyle = "rgba(37,99,255,0.22)";
          ctx.fillRect(64 + i * 228, 540, 210, 44);
          ctx.fillStyle = "#FFFFFF";
          ctx.font = "500 15px system-ui, sans-serif";
          ctx.fillText(tag, 80 + i * 228, 567);
        }
      );
    } else {
      // Social / Branding
      ctx.fillStyle = "#7C3AED";
      ctx.font = "600 15px monospace";
      ctx.fillText("CREATIVE DIRECTION & SOCIAL REELS", 64, 118);
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "700 42px system-ui, sans-serif";
      ctx.fillText("Make Your Brand Impossible to Ignore", 64, 174);

      for (let i = 0; i < 4; i++) {
        const x = 64 + i * 228;
        ctx.fillStyle = i % 2 === 0 ? "rgba(37,99,255,0.16)" : "rgba(124,58,237,0.16)";
        ctx.strokeStyle = i % 2 === 0 ? "#00D9FF" : "#7C3AED";
        ctx.fillRect(x, 225, 206, 340);
        ctx.strokeRect(x, 225, 206, 340);
        ctx.fillStyle = "#FFFFFF";
        ctx.font = "700 22px system-ui, sans-serif";
        ctx.fillText(`REEL 0${i + 1}`, x + 22, 275);
        ctx.fillStyle = "#9299A8";
        ctx.font = "400 15px system-ui, sans-serif";
        ctx.fillText("Motion Identity", x + 22, 310);
      }
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}
