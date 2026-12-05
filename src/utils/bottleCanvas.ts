import type { BottleDesignConfig, BottleSize, BottleStyle, FontStyle } from '../shared/pricing';

export const CANVAS_WIDTH = 960;
export const CANVAS_HEIGHT = 1100;

interface BottleGeometry {
  bodyWidth: number;
  bodyTop: number;
  bodyBottom: number;
  shoulderHeight: number;
  neckWidth: number;
  neckHeight: number;
  capHeight: number;
  labelTopRatio: number;
  labelHeightRatio: number;
  baseRadius: number;
}

function getBottleGeometry(size: BottleSize, style: BottleStyle): BottleGeometry {
  const isGlass = style === 'Premium Glass';
  const isMatte = style === 'Matte Black';

  if (size === '250ml') {
    return {
      bodyWidth: isGlass ? 286 : 276,
      bodyTop: 345,
      bodyBottom: 975,
      shoulderHeight: isMatte ? 132 : 114,
      neckWidth: isGlass ? 88 : 96,
      neckHeight: isGlass ? 96 : 64,
      capHeight: isGlass ? 52 : 54,
      labelTopRatio: 0.12,
      labelHeightRatio: 0.72,
      baseRadius: isGlass ? 22 : 34,
    };
  }

  if (size === '1L') {
    return {
      bodyWidth: isGlass ? 306 : 298,
      bodyTop: 245,
      bodyBottom: 998,
      shoulderHeight: isMatte ? 148 : 124,
      neckWidth: isGlass ? 88 : 98,
      neckHeight: isGlass ? 98 : 62,
      capHeight: isGlass ? 52 : 54,
      labelTopRatio: 0.12,
      labelHeightRatio: 0.70,
      baseRadius: isGlass ? 24 : 38,
    };
  }

  // 500ml balanced flagship hospitality silhouette
  return {
    bodyWidth: isGlass ? 296 : 288,
    bodyTop: 295,
    bodyBottom: 988,
    shoulderHeight: isMatte ? 140 : 120,
    neckWidth: isGlass ? 88 : 96,
    neckHeight: isGlass ? 96 : 64,
    capHeight: isGlass ? 52 : 54,
    labelTopRatio: 0.12,
    labelHeightRatio: 0.71,
    baseRadius: isGlass ? 22 : 36,
  };
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) || 12;
  const g = parseInt(clean.slice(2, 4), 16) || 19;
  const b = parseInt(clean.slice(4, 6), 16) || 34;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function getRelativeLuminance(hex: string): number {
  const clean = hex.replace('#', '');
  const r = (parseInt(clean.slice(0, 2), 16) || 0) / 255;
  const g = (parseInt(clean.slice(2, 4), 16) || 0) / 255;
  const b = (parseInt(clean.slice(4, 6), 16) || 0) / 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function buildBottleSilhouettePath(
  ctx: CanvasRenderingContext2D,
  cx: number,
  geo: BottleGeometry
) {
  const halfBody = geo.bodyWidth / 2;
  const halfNeck = geo.neckWidth / 2;
  const shoulderStart = geo.bodyTop - geo.shoulderHeight;
  const neckTop = shoulderStart - geo.neckHeight;

  ctx.beginPath();
  ctx.moveTo(cx - halfNeck, neckTop);
  ctx.lineTo(cx + halfNeck, neckTop);
  ctx.lineTo(cx + halfNeck, shoulderStart);

  // Smooth luxury carafe shoulder curve right
  ctx.bezierCurveTo(
    cx + halfNeck,
    shoulderStart + geo.shoulderHeight * 0.45,
    cx + halfBody,
    geo.bodyTop - geo.shoulderHeight * 0.52,
    cx + halfBody,
    geo.bodyTop
  );

  // Right cylindrical wall
  ctx.lineTo(cx + halfBody, geo.bodyBottom - geo.baseRadius);
  ctx.quadraticCurveTo(
    cx + halfBody,
    geo.bodyBottom,
    cx + halfBody - geo.baseRadius,
    geo.bodyBottom
  );

  // Base curve (subtle elliptical perspective)
  ctx.quadraticCurveTo(
    cx,
    geo.bodyBottom + 14,
    cx - halfBody + geo.baseRadius,
    geo.bodyBottom
  );

  ctx.quadraticCurveTo(
    cx - halfBody,
    geo.bodyBottom,
    cx - halfBody,
    geo.bodyBottom - geo.baseRadius
  );

  // Left cylindrical wall
  ctx.lineTo(cx - halfBody, geo.bodyTop);

  // Left shoulder curve back to neck
  ctx.bezierCurveTo(
    cx - halfBody,
    geo.bodyTop - geo.shoulderHeight * 0.52,
    cx - halfNeck,
    shoulderStart + geo.shoulderHeight * 0.45,
    cx - halfNeck,
    shoulderStart
  );

  ctx.closePath();
}

function drawBackdrop(ctx: CanvasRenderingContext2D, style: BottleStyle) {
  const bgGrad = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
  if (style === 'Matte Black') {
    bgGrad.addColorStop(0, '#F4F2EC');
    bgGrad.addColorStop(0.68, '#EAE5DB');
    bgGrad.addColorStop(1, '#DDD6C9');
  } else {
    bgGrad.addColorStop(0, '#F7F5F0');
    bgGrad.addColorStop(0.68, '#EFECE4');
    bgGrad.addColorStop(1, '#E4DED3');
  }
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  // Subtle architectural studio arch glow behind bottle
  const radial = ctx.createRadialGradient(
    CANVAS_WIDTH * 0.5,
    CANVAS_HEIGHT * 0.46,
    40,
    CANVAS_WIDTH * 0.5,
    CANVAS_HEIGHT * 0.48,
    460
  );
  radial.addColorStop(0, 'rgba(255, 255, 255, 0.72)');
  radial.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = radial;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  // Subtle honed travertine table horizon plane
  const tableY = 950;
  const tableGrad = ctx.createLinearGradient(0, tableY, 0, CANVAS_HEIGHT);
  tableGrad.addColorStop(0, 'rgba(218, 210, 196, 0.48)');
  tableGrad.addColorStop(1, 'rgba(202, 193, 178, 0.7)');
  ctx.fillStyle = tableGrad;
  ctx.fillRect(0, tableY, CANVAS_WIDTH, CANVAS_HEIGHT - tableY);

  ctx.strokeStyle = 'rgba(12, 19, 34, 0.06)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, tableY);
  ctx.lineTo(CANVAS_WIDTH, tableY);
  ctx.stroke();
}

function drawGroundShadow(ctx: CanvasRenderingContext2D, cx: number, geo: BottleGeometry) {
  ctx.save();
  // Soft ambient contact shadow
  const softShadow = ctx.createRadialGradient(
    cx + 12,
    geo.bodyBottom + 16,
    18,
    cx + 18,
    geo.bodyBottom + 18,
    geo.bodyWidth * 0.82
  );
  softShadow.addColorStop(0, 'rgba(12, 19, 34, 0.24)');
  softShadow.addColorStop(0.55, 'rgba(12, 19, 34, 0.09)');
  softShadow.addColorStop(1, 'rgba(12, 19, 34, 0)');
  ctx.fillStyle = softShadow;
  ctx.beginPath();
  ctx.ellipse(cx + 16, geo.bodyBottom + 18, geo.bodyWidth * 0.82, 34, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tight dark contact occlusion directly under the base
  const tight = ctx.createRadialGradient(
    cx,
    geo.bodyBottom + 8,
    10,
    cx,
    geo.bodyBottom + 8,
    geo.bodyWidth * 0.48
  );
  tight.addColorStop(0, 'rgba(12, 19, 34, 0.36)');
  tight.addColorStop(1, 'rgba(12, 19, 34, 0)');
  ctx.fillStyle = tight;
  ctx.beginPath();
  ctx.ellipse(cx, geo.bodyBottom + 8, geo.bodyWidth * 0.48, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBottleBody(
  ctx: CanvasRenderingContext2D,
  cx: number,
  geo: BottleGeometry,
  style: BottleStyle
) {
  const halfBody = geo.bodyWidth / 2;
  const shoulderStart = geo.bodyTop - geo.shoulderHeight;
  const neckTop = shoulderStart - geo.neckHeight;

  ctx.save();
  buildBottleSilhouettePath(ctx, cx, geo);
  ctx.clip();

  if (style === 'Matte Black') {
    const matteGrad = ctx.createLinearGradient(cx - halfBody, 0, cx + halfBody, 0);
    matteGrad.addColorStop(0, '#090C12');
    matteGrad.addColorStop(0.16, '#1B212E');
    matteGrad.addColorStop(0.32, '#2B3242');
    matteGrad.addColorStop(0.54, '#141822');
    matteGrad.addColorStop(0.84, '#0D1017');
    matteGrad.addColorStop(1, '#1E2430');
    ctx.fillStyle = matteGrad;
    ctx.fillRect(cx - halfBody - 10, neckTop - 10, geo.bodyWidth + 20, geo.bodyBottom - neckTop + 40);

    // Subtle satin vertical sheen on left shoulder & flank
    const satin = ctx.createLinearGradient(cx - halfBody * 0.72, 0, cx - halfBody * 0.25, 0);
    satin.addColorStop(0, 'rgba(255,255,255,0)');
    satin.addColorStop(0.5, 'rgba(255,255,255,0.09)');
    satin.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = satin;
    ctx.fillRect(cx - halfBody, neckTop, geo.bodyWidth, geo.bodyBottom - neckTop + 20);
  } else if (style === 'Premium Glass') {
    // Crystal flint glass with luminous mineral transparency
    const glassGrad = ctx.createLinearGradient(cx - halfBody, 0, cx + halfBody, 0);
    glassGrad.addColorStop(0, 'rgba(176, 192, 206, 0.62)');
    glassGrad.addColorStop(0.1, 'rgba(246, 250, 253, 0.92)');
    glassGrad.addColorStop(0.24, 'rgba(225, 236, 244, 0.56)');
    glassGrad.addColorStop(0.5, 'rgba(252, 253, 254, 0.36)');
    glassGrad.addColorStop(0.78, 'rgba(205, 219, 232, 0.52)');
    glassGrad.addColorStop(0.92, 'rgba(248, 252, 255, 0.88)');
    glassGrad.addColorStop(1, 'rgba(154, 172, 188, 0.68)');
    ctx.fillStyle = glassGrad;
    ctx.fillRect(cx - halfBody - 10, neckTop - 10, geo.bodyWidth + 20, geo.bodyBottom - neckTop + 40);

    // Water fill subtle cool tint below neck
    const waterTop = shoulderStart + 16;
    const waterGrad = ctx.createLinearGradient(0, waterTop, 0, geo.bodyBottom);
    waterGrad.addColorStop(0, 'rgba(220, 235, 245, 0.24)');
    waterGrad.addColorStop(0.85, 'rgba(206, 224, 238, 0.32)');
    waterGrad.addColorStop(1, 'rgba(165, 184, 200, 0.48)');
    ctx.fillStyle = waterGrad;
    ctx.fillRect(cx - halfBody, waterTop, geo.bodyWidth, geo.bodyBottom - waterTop);

    // Water meniscus line
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(cx, waterTop, geo.neckWidth * 0.54, 6, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Heavy solid flint glass punt base
    const puntTop = geo.bodyBottom - 62;
    const puntGrad = ctx.createLinearGradient(0, puntTop, 0, geo.bodyBottom + 10);
    puntGrad.addColorStop(0, 'rgba(255, 255, 255, 0.55)');
    puntGrad.addColorStop(0.35, 'rgba(175, 192, 208, 0.42)');
    puntGrad.addColorStop(0.75, 'rgba(245, 250, 255, 0.78)');
    puntGrad.addColorStop(1, 'rgba(130, 148, 166, 0.65)');
    ctx.fillStyle = puntGrad;
    ctx.fillRect(cx - halfBody, puntTop, geo.bodyWidth, 78);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - halfBody + 14, puntTop + 2);
    ctx.quadraticCurveTo(cx, puntTop + 16, cx + halfBody - 14, puntTop + 2);
    ctx.stroke();
  } else {
    // Clear PET — sleek crystal-clear hospitality PET
    const petGrad = ctx.createLinearGradient(cx - halfBody, 0, cx + halfBody, 0);
    petGrad.addColorStop(0, 'rgba(186, 202, 218, 0.52)');
    petGrad.addColorStop(0.11, 'rgba(250, 253, 255, 0.88)');
    petGrad.addColorStop(0.28, 'rgba(232, 241, 248, 0.42)');
    petGrad.addColorStop(0.55, 'rgba(255, 255, 255, 0.25)');
    petGrad.addColorStop(0.84, 'rgba(214, 228, 240, 0.45)');
    petGrad.addColorStop(0.94, 'rgba(250, 253, 255, 0.82)');
    petGrad.addColorStop(1, 'rgba(172, 190, 206, 0.58)');
    ctx.fillStyle = petGrad;
    ctx.fillRect(cx - halfBody - 10, neckTop - 10, geo.bodyWidth + 20, geo.bodyBottom - neckTop + 40);

    // Subtle mineral water meniscus at shoulder
    const waterTop = shoulderStart + 22;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(cx, waterTop, geo.neckWidth * 0.58, 5, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Soft PET base refraction ring
    const baseGrad = ctx.createLinearGradient(0, geo.bodyBottom - 36, 0, geo.bodyBottom + 12);
    baseGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
    baseGrad.addColorStop(0.65, 'rgba(184, 202, 218, 0.34)');
    baseGrad.addColorStop(1, 'rgba(138, 156, 174, 0.46)');
    ctx.fillStyle = baseGrad;
    ctx.fillRect(cx - halfBody, geo.bodyBottom - 36, geo.bodyWidth, 56);
  }

  ctx.restore();

  // Outer silhouette crisp contour stroke
  ctx.save();
  buildBottleSilhouettePath(ctx, cx, geo);
  ctx.strokeStyle =
    style === 'Matte Black'
      ? 'rgba(12, 19, 34, 0.45)'
      : style === 'Premium Glass'
        ? 'rgba(110, 128, 148, 0.42)'
        : 'rgba(124, 142, 160, 0.35)';
  ctx.lineWidth = style === 'Premium Glass' ? 2.5 : 1.8;
  ctx.stroke();
  ctx.restore();
}

function drawBottleCap(
  ctx: CanvasRenderingContext2D,
  cx: number,
  geo: BottleGeometry,
  style: BottleStyle
) {
  const shoulderStart = geo.bodyTop - geo.shoulderHeight;
  const neckTop = shoulderStart - geo.neckHeight;
  const capWidth = geo.neckWidth + (style === 'Premium Glass' ? 14 : 12);
  const capX = cx - capWidth / 2;
  const capY = neckTop - geo.capHeight + 6;
  const r = 10;

  ctx.save();

  // Neck collar ring
  ctx.fillStyle =
    style === 'Premium Glass'
      ? '#C9A96E'
      : style === 'Matte Black'
        ? '#B89658'
        : 'rgba(218, 224, 232, 0.9)';
  ctx.fillRect(cx - (geo.neckWidth + 8) / 2, neckTop + 2, geo.neckWidth + 8, 9);

  // Rounded cap body
  ctx.beginPath();
  ctx.moveTo(capX + r, capY);
  ctx.lineTo(capX + capWidth - r, capY);
  ctx.quadraticCurveTo(capX + capWidth, capY, capX + capWidth, capY + r);
  ctx.lineTo(capX + capWidth, capY + geo.capHeight);
  ctx.lineTo(capX, capY + geo.capHeight);
  ctx.lineTo(capX, capY + r);
  ctx.quadraticCurveTo(capX, capY, capX + r, capY);
  ctx.closePath();

  const capGrad = ctx.createLinearGradient(capX, 0, capX + capWidth, 0);
  if (style === 'Premium Glass') {
    // Brushed champagne gold cap
    capGrad.addColorStop(0, '#9B7C44');
    capGrad.addColorStop(0.24, '#DFC48C');
    capGrad.addColorStop(0.45, '#F0DEB4');
    capGrad.addColorStop(0.7, '#B89554');
    capGrad.addColorStop(1, '#856733');
  } else if (style === 'Matte Black') {
    // Satin obsidian anodized cap
    capGrad.addColorStop(0, '#0A0D13');
    capGrad.addColorStop(0.28, '#283040');
    capGrad.addColorStop(0.55, '#141923');
    capGrad.addColorStop(1, '#090C11');
  } else {
    // Brushed silver-champagne cap for Clear PET
    capGrad.addColorStop(0, '#BCC4CE');
    capGrad.addColorStop(0.25, '#F3F6FA');
    capGrad.addColorStop(0.52, '#DCE2EA');
    capGrad.addColorStop(0.82, '#ABB5C2');
    capGrad.addColorStop(1, '#CED5DF');
  }

  ctx.fillStyle = capGrad;
  ctx.fill();

  // Subtle horizontal knurling highlight near cap base
  ctx.strokeStyle =
    style === 'Matte Black' ? 'rgba(255,255,255,0.12)' : 'rgba(12,19,34,0.14)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(capX + 2, capY + geo.capHeight - 10);
  ctx.lineTo(capX + capWidth - 2, capY + geo.capHeight - 10);
  ctx.stroke();

  ctx.restore();
}

function getFontDeclaration(fontStyle: FontStyle, weight: number, sizePx: number): string {
  if (fontStyle === 'serif') {
    return `${weight} ${sizePx}px "Cormorant Garamond", Georgia, serif`;
  }
  if (fontStyle === 'display') {
    return `${weight} ${sizePx}px "Plus Jakarta Sans", sans-serif`;
  }
  return `${weight} ${sizePx}px "Plus Jakarta Sans", sans-serif`;
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [''];
  const lines: string[] = [];
  let current = words[0];

  for (let i = 1; i < words.length; i++) {
    const candidate = `${current} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
      if (lines.length === maxLines - 1) {
        const rest = words.slice(i).join(' ');
        current = rest;
        break;
      }
    }
  }
  lines.push(current);
  return lines.slice(0, maxLines);
}

function drawDeterministicQr(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
  seedText: string
) {
  const cells = 15;
  const cellSize = size / cells;

  // Deterministic hash from brand text so QR looks crisp and authentic
  let hash = 2166136261;
  for (let i = 0; i < seedText.length; i++) {
    hash ^= seedText.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  const drawFinder = (gx: number, gy: number) => {
    ctx.fillStyle = color;
    ctx.fillRect(x + gx * cellSize, y + gy * cellSize, cellSize * 5, cellSize * 5);
    ctx.clearRect(0, 0, 0, 0); // no-op
  };

  ctx.save();
  // Quiet zone backing
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.fillRect(x - 5, y - 5, size + 10, size + 10);

  const isFinderArea = (r: number, c: number) =>
    (r < 5 && c < 5) || (r < 5 && c >= cells - 5) || (r >= cells - 5 && c < 5);

  const drawFinderPattern = (startR: number, startC: number) => {
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        const isBorder = r === 0 || r === 4 || c === 0 || c === 4;
        const isCenter = r === 2 && c === 2;
        if (isBorder || isCenter) {
          ctx.fillStyle = '#0C1322';
          ctx.fillRect(
            x + (startC + c) * cellSize,
            y + (startR + r) * cellSize,
            cellSize + 0.3,
            cellSize + 0.3
          );
        }
      }
    }
  };

  // Avoid unused helper warning
  void drawFinder;

  drawFinderPattern(0, 0);
  drawFinderPattern(0, cells - 5);
  drawFinderPattern(cells - 5, 0);

  ctx.fillStyle = '#0C1322';
  for (let r = 0; r < cells; r++) {
    for (let c = 0; c < cells; c++) {
      if (isFinderArea(r, c)) continue;
      if (r === 5 && (c < 6 || c >= cells - 6)) continue;
      if (c === 5 && (r < 6 || r >= cells - 6)) continue;
      const bit = ((hash >>> ((r * 7 + c * 13) % 24)) ^ (r * 3 + c * 5)) & 1;
      if (bit === 1) {
        ctx.fillRect(x + c * cellSize, y + r * cellSize, cellSize + 0.3, cellSize + 0.3);
      }
    }
  }
  ctx.restore();
}

function drawEcoBotanicalAccents(
  ctx: CanvasRenderingContext2D,
  lx: number,
  ly: number,
  lw: number,
  lh: number,
  accentColor: string
) {
  ctx.save();
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 1.4;

  // Delicate flowing water wave contours across the bottom quarter
  for (let i = 0; i < 3; i++) {
    const waveY = ly + lh - 56 + i * 10;
    ctx.beginPath();
    ctx.moveTo(lx + 16, waveY);
    ctx.bezierCurveTo(
      lx + lw * 0.33,
      waveY - 9,
      lx + lw * 0.66,
      waveY + 9,
      lx + lw - 16,
      waveY
    );
    ctx.stroke();
  }

  // Minimalist botanical leaf pair centered at top
  const cx = lx + lw / 2;
  const topY = ly + 32;
  ctx.beginPath();
  ctx.moveTo(cx, topY + 14);
  ctx.quadraticCurveTo(cx - 14, topY + 4, cx - 10, topY - 8);
  ctx.quadraticCurveTo(cx - 1, topY - 4, cx, topY + 14);
  ctx.moveTo(cx, topY + 14);
  ctx.quadraticCurveTo(cx + 14, topY + 4, cx + 10, topY - 8);
  ctx.quadraticCurveTo(cx + 1, topY - 4, cx, topY + 14);
  ctx.stroke();
  ctx.restore();
}

function drawLabelOnBottle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  geo: BottleGeometry,
  design: BottleDesignConfig,
  loadedLogo: HTMLImageElement | null
) {
  const bodyHeight = geo.bodyBottom - geo.bodyTop;
  const lw = geo.bodyWidth - 6;
  const lh = Math.round(bodyHeight * geo.labelHeightRatio);
  const lx = cx - lw / 2;
  const ly = Math.round(geo.bodyTop + bodyHeight * geo.labelTopRatio);

  const isDarkLabel = getRelativeLuminance(design.bgColor) < 0.35;
  const accentGold = isDarkLabel ? '#D4B475' : '#A98749';
  const subtleInk = hexToRgba(design.textColor, 0.32);
  const midInk = hexToRgba(design.textColor, 0.72);

  ctx.save();

  // Clip label smoothly inside bottle silhouette + label rectangle
  buildBottleSilhouettePath(ctx, cx, geo);
  ctx.clip();

  ctx.beginPath();
  ctx.rect(lx, ly, lw, lh);
  ctx.clip();

  // Label base stock fill
  ctx.fillStyle = design.bgColor;
  ctx.fillRect(lx, ly, lw, lh);

  // Subtle cotton paper grain feel via soft gradient
  const paperGrad = ctx.createLinearGradient(lx, ly, lx, ly + lh);
  paperGrad.addColorStop(0, 'rgba(255,255,255,0.08)');
  paperGrad.addColorStop(0.5, 'rgba(255,255,255,0)');
  paperGrad.addColorStop(1, 'rgba(0,0,0,0.05)');
  ctx.fillStyle = paperGrad;
  ctx.fillRect(lx, ly, lw, lh);

  // Template-specific architectural geometry
  if (design.templateId === 'minimalist-luxury') {
    ctx.strokeStyle = accentGold;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(lx + 16, ly + 16, lw - 32, lh - 32);

    ctx.strokeStyle = subtleInk;
    ctx.lineWidth = 0.8;
    ctx.strokeRect(lx + 22, ly + 22, lw - 44, lh - 44);
  } else if (design.templateId === 'classic-cafe') {
    // Warm double border + centered medallion frame
    ctx.strokeStyle = hexToRgba(design.textColor, 0.45);
    ctx.lineWidth = 2;
    ctx.strokeRect(lx + 14, ly + 14, lw - 28, lh - 28);

    ctx.strokeStyle = accentGold;
    ctx.lineWidth = 1;
    ctx.strokeRect(lx + 21, ly + 21, lw - 42, lh - 42);

    // Top & bottom cafe diamond crest dividers
    const drawDiamond = (dy: number) => {
      ctx.fillStyle = accentGold;
      ctx.beginPath();
      ctx.moveTo(cx, dy - 5);
      ctx.lineTo(cx + 6, dy);
      ctx.lineTo(cx, dy + 5);
      ctx.lineTo(cx - 6, dy);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = hexToRgba(design.textColor, 0.25);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(lx + 46, dy);
      ctx.lineTo(cx - 14, dy);
      ctx.moveTo(cx + 14, dy);
      ctx.lineTo(lx + lw - 46, dy);
      ctx.stroke();
    };
    drawDiamond(ly + 42);
    drawDiamond(ly + lh - 46);
  } else if (design.templateId === 'modern-bold') {
    // Full-color bold architectural bands top & bottom
    ctx.fillStyle = accentGold;
    ctx.fillRect(lx, ly, lw, 10);
    ctx.fillRect(lx, ly + lh - 10, lw, 10);

    // Subtle geometric inner hairline rules
    ctx.strokeStyle = hexToRgba(design.textColor, 0.16);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(lx + 24, ly + 36);
    ctx.lineTo(lx + lw - 24, ly + 36);
    ctx.moveTo(lx + 24, ly + lh - 38);
    ctx.lineTo(lx + lw - 24, ly + lh - 38);
    ctx.stroke();
  } else if (design.templateId === 'eco-pure') {
    drawEcoBotanicalAccents(ctx, lx, ly, lw, lh, hexToRgba(design.textColor, 0.34));
    ctx.strokeStyle = hexToRgba(design.textColor, 0.22);
    ctx.lineWidth = 1;
    ctx.strokeRect(lx + 16, ly + 16, lw - 32, lh - 32);
  }

  // Compute clean vertical zones inside label so logo + brand + tagline + QR never collide
  const innerPadX = 30;
  const maxTextWidth = lw - innerPadX * 2;
  const hasLogo = Boolean(loadedLogo);
  const hasQr = design.includeQr;

  // Top micro eyebrow
  ctx.fillStyle = midInk;
  ctx.font = '500 10.5px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const topEyebrowY =
    design.templateId === 'eco-pure'
      ? ly + 62
      : design.templateId === 'classic-cafe'
        ? ly + 64
        : ly + 46;
  ctx.fillText('CURATED TABLE WATER', cx, topEyebrowY);

  // Content vertical center calculations
  const bottomReserved = hasQr ? 142 : 66;
  const contentTop = topEyebrowY + 18;
  const contentBottom = ly + lh - bottomReserved;
  const contentZoneHeight = Math.max(120, contentBottom - contentTop);

  // Brand name typography setup
  const rawBrand = design.brandText.trim() || 'Your Venue Name';
  const displayBrand = design.fontStyle === 'display' ? rawBrand.toUpperCase() : rawBrand;
  const baseFontSize =
    design.fontStyle === 'serif'
      ? 34
      : design.fontStyle === 'display'
        ? 25
        : 27;
  const adjustedFontSize =
    displayBrand.length > 22
      ? Math.round(baseFontSize * 0.78)
      : displayBrand.length > 15
        ? Math.round(baseFontSize * 0.88)
        : baseFontSize;

  ctx.font = getFontDeclaration(
    design.fontStyle,
    design.fontStyle === 'display' ? 700 : 600,
    adjustedFontSize
  );
  const brandLines = wrapLines(ctx, displayBrand, maxTextWidth, 2);
  const brandLineHeight = Math.round(adjustedFontSize * 1.16);
  const brandBlockHeight = brandLines.length * brandLineHeight;

  const taglineText = design.tagline.trim();
  const taglineBlockHeight = taglineText ? 26 : 0;

  let logoDrawW = 0;
  let logoDrawH = 0;
  if (hasLogo && loadedLogo) {
    const maxLogoBox = Math.min(82 * design.logoScale, contentZoneHeight * 0.44);
    const ratio = loadedLogo.width / Math.max(1, loadedLogo.height);
    if (ratio >= 1) {
      logoDrawW = Math.min(maxLogoBox * 1.35, lw - 68);
      logoDrawH = logoDrawW / ratio;
      if (logoDrawH > maxLogoBox) {
        logoDrawH = maxLogoBox;
        logoDrawW = logoDrawH * ratio;
      }
    } else {
      logoDrawH = maxLogoBox;
      logoDrawW = logoDrawH * ratio;
    }
  }

  const gapLogoToBrand = hasLogo ? 16 : 0;
  const gapBrandToTagline = taglineText ? 14 : 0;
  const totalBlockHeight =
    logoDrawH + gapLogoToBrand + brandBlockHeight + gapBrandToTagline + taglineBlockHeight;

  let cursorY = contentTop + Math.max(0, (contentZoneHeight - totalBlockHeight) / 2);

  // Draw uploaded custom logo
  if (hasLogo && loadedLogo) {
    ctx.drawImage(loadedLogo, cx - logoDrawW / 2, cursorY, logoDrawW, logoDrawH);
    cursorY += logoDrawH + gapLogoToBrand;
  }

  // Draw brand text
  ctx.fillStyle = design.textColor;
  ctx.font = getFontDeclaration(
    design.fontStyle,
    design.fontStyle === 'display' ? 700 : 600,
    adjustedFontSize
  );
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  for (let i = 0; i < brandLines.length; i++) {
    ctx.fillText(brandLines[i], cx, cursorY + i * brandLineHeight);
  }
  cursorY += brandBlockHeight;

  // Subtle gold hairline separator between brand & tagline
  if (taglineText) {
    ctx.strokeStyle = accentGold;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(cx - 22, cursorY + 6);
    ctx.lineTo(cx + 22, cursorY + 6);
    ctx.stroke();

    ctx.fillStyle = midInk;
    ctx.font = '500 12px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    const tagLines = wrapLines(ctx, taglineText, maxTextWidth, 2);
    tagLines.forEach((line, idx) => {
      ctx.fillText(line, cx, cursorY + 14 + idx * 16);
    });
  }

  // Optional Scan for Menu QR block
  if (hasQr) {
    const qrSize = 50;
    const qrY = ly + lh - 122;
    drawDeterministicQr(ctx, cx - qrSize / 2, qrY, qrSize, design.textColor, rawBrand);

    ctx.fillStyle = midInk;
    ctx.font = '600 9.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText('SCAN FOR MENU', cx, qrY + qrSize + 10);
  }

  // Bottom mineral volume specification (safely inside inner border frame)
  ctx.fillStyle = hexToRgba(design.textColor, 0.58);
  ctx.font = '500 9.5px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  const bottomFooterY =
    design.templateId === 'modern-bold' ? ly + lh - 20 : ly + lh - 30;
  ctx.fillText(`${design.bottleSize} · NATURAL MINERAL WATER`, cx, bottomFooterY);

  // Cylindrical wrap shading directly over the label so it curves around the bottle
  const wrapShade = ctx.createLinearGradient(lx, 0, lx + lw, 0);
  wrapShade.addColorStop(0, 'rgba(12, 19, 34, 0.24)');
  wrapShade.addColorStop(0.12, 'rgba(12, 19, 34, 0.05)');
  wrapShade.addColorStop(0.28, 'rgba(255, 255, 255, 0.14)');
  wrapShade.addColorStop(0.45, 'rgba(255, 255, 255, 0.02)');
  wrapShade.addColorStop(0.84, 'rgba(12, 19, 34, 0.06)');
  wrapShade.addColorStop(1, 'rgba(12, 19, 34, 0.28)');
  ctx.fillStyle = wrapShade;
  ctx.fillRect(lx, ly, lw, lh);

  // Subtle top & bottom paper edge bevel shadow
  ctx.fillStyle = 'rgba(12, 19, 34, 0.16)';
  ctx.fillRect(lx, ly, lw, 1.5);
  ctx.fillRect(lx, ly + lh - 1.5, lw, 1.5);

  ctx.restore();
}

function drawSpecularHighlights(
  ctx: CanvasRenderingContext2D,
  cx: number,
  geo: BottleGeometry,
  style: BottleStyle
) {
  const halfBody = geo.bodyWidth / 2;
  const shoulderStart = geo.bodyTop - geo.shoulderHeight;
  const neckTop = shoulderStart - geo.neckHeight;

  ctx.save();
  buildBottleSilhouettePath(ctx, cx, geo);
  ctx.clip();

  // Primary vertical studio softbox highlight ribbon (left third)
  const leftHighlightAlpha =
    style === 'Matte Black' ? 0.11 : style === 'Premium Glass' ? 0.42 : 0.34;
  const softbox = ctx.createLinearGradient(
    cx - halfBody * 0.72,
    0,
    cx - halfBody * 0.38,
    0
  );
  softbox.addColorStop(0, 'rgba(255, 255, 255, 0)');
  softbox.addColorStop(0.45, `rgba(255, 255, 255, ${leftHighlightAlpha})`);
  softbox.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = softbox;
  ctx.fillRect(
    cx - halfBody * 0.76,
    neckTop,
    halfBody * 0.46,
    geo.bodyBottom - neckTop
  );

  // Crisp right rim reflection
  const rimAlpha = style === 'Matte Black' ? 0.14 : 0.36;
  const rim = ctx.createLinearGradient(
    cx + halfBody * 0.74,
    0,
    cx + halfBody,
    0
  );
  rim.addColorStop(0, 'rgba(255, 255, 255, 0)');
  rim.addColorStop(0.62, `rgba(255, 255, 255, ${rimAlpha})`);
  rim.addColorStop(1, 'rgba(255, 255, 255, 0.04)');
  ctx.fillStyle = rim;
  ctx.fillRect(
    cx + halfBody * 0.72,
    neckTop,
    halfBody * 0.3,
    geo.bodyBottom - neckTop
  );

  ctx.restore();
}

export function renderBottleMockup(
  ctx: CanvasRenderingContext2D,
  design: BottleDesignConfig,
  loadedLogo: HTMLImageElement | null
): void {
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  const cx = CANVAS_WIDTH / 2;
  const geo = getBottleGeometry(design.bottleSize, design.bottleStyle);

  drawBackdrop(ctx, design.bottleStyle);
  drawGroundShadow(ctx, cx, geo);
  drawBottleBody(ctx, cx, geo, design.bottleStyle);
  drawLabelOnBottle(ctx, cx, geo, design, loadedLogo);
  drawSpecularHighlights(ctx, cx, geo, design.bottleStyle);
  drawBottleCap(ctx, cx, geo, design.bottleStyle);
}
