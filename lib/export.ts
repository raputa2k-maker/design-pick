import { DesignElement, ColorDetails, TextDetails } from "./types";

// 배지 색상 매핑
const BADGE_COLORS: Record<string, string> = {
  color: "#00cec9",
  text: "#fdcb6e",
  image: "#6c5ce7",
  icon: "#ff7675",
  layout: "#a29bfe",
};

// roundRect 폴리필 (구형 브라우저 대응)
const drawRoundRect = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void => {
  if (typeof ctx.roundRect === "function") {
    ctx.roundRect(x, y, w, h, r);
  } else {
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.arcTo(x + w, y, x + w, y + r, r);
    ctx.lineTo(x + w, y + h - r);
    ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
    ctx.lineTo(x + r, y + h);
    ctx.arcTo(x, y + h, x, y + h - r, r);
    ctx.lineTo(x, y + r);
    ctx.arcTo(x, y, x + r, y, r);
    ctx.closePath();
  }
};

// Canvas에 단일 요소 렌더링 (PNG용)
const renderElementToCanvas = (
  canvas: HTMLCanvasElement,
  element: DesignElement
): void => {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const w = canvas.width;

  // 배경
  ctx.fillStyle = "#1a1a26";
  ctx.fillRect(0, 0, w, canvas.height);

  // 배지
  const badgeColor = BADGE_COLORS[element.type] || "#6c5ce7";
  ctx.fillStyle = badgeColor;
  ctx.beginPath();
  drawRoundRect(ctx, 24, 24, 80, 28, 6);
  ctx.fill();
  ctx.fillStyle = "#000";
  ctx.font = "bold 13px Outfit, sans-serif";
  ctx.fillText(element.type.toUpperCase(), 34, 43);

  // 이름
  ctx.fillStyle = "#f0f0f5";
  ctx.font = "bold 24px 'Noto Sans KR', sans-serif";
  ctx.fillText(element.name, 24, 88);

  // 설명
  ctx.fillStyle = "#8888a0";
  ctx.font = "14px 'Noto Sans KR', sans-serif";
  wrapText(ctx, element.description, 24, 120, w - 48, 20);

  // 타입별 시각화
  if (element.type === "color") {
    const colors = (element.details as ColorDetails).colors || [];
    const swatchSize = Math.min(100, (w - 48 - (colors.length - 1) * 12) / colors.length);
    const startY = 180;
    colors.forEach((color, i) => {
      const x = 24 + i * (swatchSize + 12);
      ctx.fillStyle = color;
      ctx.beginPath();
      drawRoundRect(ctx, x, startY, swatchSize, swatchSize, 12);
      ctx.fill();

      ctx.fillStyle = "#f0f0f5";
      ctx.font = "12px Outfit, monospace";
      ctx.fillText(color, x, startY + swatchSize + 18);
    });
  } else if (element.type === "text") {
    const details = element.details as TextDetails;
    const startY = 180;

    ctx.fillStyle = "#f0f0f5";
    ctx.font = `${details.fontWeight || "400"} 32px ${details.fontFamily || "sans-serif"}`;
    ctx.fillText(details.sampleText || "샘플 텍스트", 24, startY + 36);

    ctx.fillStyle = "#8888a0";
    ctx.font = "13px Outfit, sans-serif";
    ctx.fillText(
      `${details.fontFamily || "—"} / ${details.fontSize || "—"} / ${details.fontWeight || "—"}`,
      24,
      startY + 64
    );
  } else {
    const desc = (element.details as { description?: string })?.description || "";
    ctx.fillStyle = "#a29bfe";
    ctx.font = "16px 'Noto Sans KR', sans-serif";
    wrapText(ctx, desc, 24, 200, w - 48, 24);
  }
};

// 텍스트 줄바꿈 헬퍼
const wrapText = (
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): void => {
  if (!text) return;
  const chars = text.split("");
  let line = "";
  let curY = y;

  for (const char of chars) {
    const testLine = line + char;
    if (ctx.measureText(testLine).width > maxWidth) {
      ctx.fillText(line, x, curY);
      line = char;
      curY += lineHeight;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line, x, curY);
};

// PNG 내보내기 (개별 요소)
export const exportElementAsPng = async (element: DesignElement): Promise<void> => {
  const canvas = document.createElement("canvas");
  canvas.width = 800;
  canvas.height = 600;
  renderElementToCanvas(canvas, element);

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/png")
  );
  if (!blob) return;

  downloadBlob(blob, `designpick-${element.type}-${element.id}.png`);
};

// SVG 내보내기 (개별 요소)
export const exportElementAsSvg = (element: DesignElement): void => {
  const w = 800;
  const h = 600;
  const badgeColor = BADGE_COLORS[element.type] || "#6c5ce7";

  let content = "";

  if (element.type === "color") {
    const colors = (element.details as ColorDetails).colors || [];
    const swatchSize = Math.min(100, (w - 48 - (colors.length - 1) * 12) / colors.length);
    colors.forEach((color, i) => {
      const x = 24 + i * (swatchSize + 12);
      content += `<rect x="${x}" y="180" width="${swatchSize}" height="${swatchSize}" rx="12" fill="${color}"/>`;
      content += `<text x="${x}" y="${180 + swatchSize + 18}" fill="#f0f0f5" font-family="Outfit, monospace" font-size="12">${escapeXml(color)}</text>`;
    });
  } else if (element.type === "text") {
    const details = element.details as TextDetails;
    content += `<text x="24" y="216" fill="#f0f0f5" font-family="${escapeXml(details.fontFamily || "sans-serif")}" font-size="32" font-weight="${details.fontWeight || "400"}">${escapeXml(details.sampleText || "샘플 텍스트")}</text>`;
    content += `<text x="24" y="248" fill="#8888a0" font-family="Outfit, sans-serif" font-size="13">${escapeXml(details.fontFamily || "—")} / ${escapeXml(details.fontSize || "—")} / ${escapeXml(details.fontWeight || "—")}</text>`;
  } else {
    const desc = (element.details as { description?: string })?.description || "";
    content += `<text x="24" y="200" fill="#a29bfe" font-family="Noto Sans KR, sans-serif" font-size="16">${escapeXml(desc)}</text>`;
  }

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <rect width="${w}" height="${h}" fill="#1a1a26" rx="16"/>
  <rect x="24" y="24" width="80" height="28" rx="6" fill="${badgeColor}"/>
  <text x="34" y="43" fill="#000" font-family="Outfit, sans-serif" font-size="13" font-weight="bold">${element.type.toUpperCase()}</text>
  <text x="24" y="88" fill="#f0f0f5" font-family="Noto Sans KR, sans-serif" font-size="24" font-weight="bold">${escapeXml(element.name)}</text>
  <text x="24" y="120" fill="#8888a0" font-family="Noto Sans KR, sans-serif" font-size="14">${escapeXml(element.description)}</text>
  ${content}
</svg>`;

  const blob = new Blob([svg], { type: "image/svg+xml" });
  downloadBlob(blob, `designpick-${element.type}-${element.id}.svg`);
};

// Canva용 요약 이미지 생성 + 다운로드
export const exportForCanva = async (elements: DesignElement[]): Promise<void> => {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1080;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // 배경
  ctx.fillStyle = "#0a0a0f";
  ctx.fillRect(0, 0, 1080, 1080);

  // 타이틀
  ctx.fillStyle = "#6c5ce7";
  ctx.font = "bold 36px Outfit, sans-serif";
  ctx.fillText("DesignPick — 추출 결과", 40, 60);

  ctx.fillStyle = "#8888a0";
  ctx.font = "16px 'Noto Sans KR', sans-serif";
  ctx.fillText(`총 ${elements.length}개 요소`, 40, 90);

  // 요소 요약 카드
  let y = 130;
  elements.forEach((el) => {
    if (y > 1020) return;

    const badgeColor = BADGE_COLORS[el.type] || "#6c5ce7";

    ctx.fillStyle = "#1a1a26";
    ctx.beginPath();
    drawRoundRect(ctx, 30, y, 1020, 80, 12);
    ctx.fill();

    ctx.fillStyle = badgeColor;
    ctx.beginPath();
    drawRoundRect(ctx, 46, y + 14, 64, 22, 4);
    ctx.fill();
    ctx.fillStyle = "#000";
    ctx.font = "bold 11px Outfit, sans-serif";
    ctx.fillText(el.type.toUpperCase(), 54, y + 30);

    ctx.fillStyle = "#f0f0f5";
    ctx.font = "bold 18px 'Noto Sans KR', sans-serif";
    ctx.fillText(el.name, 122, y + 32);

    ctx.fillStyle = "#8888a0";
    ctx.font = "13px 'Noto Sans KR', sans-serif";
    const desc = el.description.length > 60 ? el.description.slice(0, 60) + "..." : el.description;
    ctx.fillText(desc, 46, y + 60);

    if (el.type === "color") {
      const colors = (el.details as ColorDetails).colors || [];
      colors.slice(0, 6).forEach((color, ci) => {
        ctx.fillStyle = color;
        ctx.beginPath();
        drawRoundRect(ctx, 700 + ci * 40, y + 14, 30, 30, 6);
        ctx.fill();
      });
    }

    y += 96;
  });

  // 워터마크
  ctx.fillStyle = "#2a2a3a";
  ctx.font = "14px Outfit, sans-serif";
  ctx.fillText("Generated by DesignPick", 40, 1060);

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/png")
  );
  if (!blob) return;

  downloadBlob(blob, "designpick-canva-summary.png");

  // Canva 에디터 열기 (딥링크)
  // 추후 Canva Connect API 연동 시 이 부분을 교체
  setTimeout(() => {
    window.open("https://www.canva.com/design/create", "_blank");
  }, 500);
};

// 일괄 PNG 내보내기
export const exportAllAsPng = async (elements: DesignElement[]): Promise<void> => {
  for (const el of elements) {
    try {
      await exportElementAsPng(el);
    } catch {
      // 개별 실패 시 다음 요소로 진행
    }
    await new Promise((r) => setTimeout(r, 300));
  }
};

// 일괄 SVG 내보내기
export const exportAllAsSvg = async (elements: DesignElement[]): Promise<void> => {
  for (const el of elements) {
    try {
      exportElementAsSvg(el);
    } catch {
      // 개별 실패 시 다음 요소로 진행
    }
    await new Promise((r) => setTimeout(r, 300));
  }
};

// 유틸: Blob 다운로드
const downloadBlob = (blob: Blob, filename: string): void => {
  const url = URL.createObjectURL(blob);
  try {
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  } finally {
    URL.revokeObjectURL(url);
  }
};

// 유틸: XML 이스케이프
const escapeXml = (str: string): string =>
  str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
