"use client";

import { DesignElement, ColorDetails, TextDetails, LayoutDetails } from "@/lib/types";

interface ElementCardProps {
  element: DesignElement;
  selected: boolean;
  onToggle: () => void;
  style?: React.CSSProperties;
}

const BADGE_CONFIG: Record<string, { color: string; bg: string; label: string }> = {
  color: { color: "#00cec9", bg: "bg-[#00cec9]/15", label: "COLOR" },
  text: { color: "#fdcb6e", bg: "bg-[#fdcb6e]/15", label: "TEXT" },
  image: { color: "#6c5ce7", bg: "bg-[#6c5ce7]/15", label: "IMAGE" },
  icon: { color: "#ff7675", bg: "bg-[#ff7675]/15", label: "ICON" },
  layout: { color: "#a29bfe", bg: "bg-[#a29bfe]/15", label: "LAYOUT" },
};

const ElementCard = ({ element, selected, onToggle, style }: ElementCardProps) => {
  const badge = BADGE_CONFIG[element.type] || BADGE_CONFIG.layout;

  return (
    <button
      onClick={onToggle}
      className={`group relative w-full rounded-2xl border p-5 text-left transition-all duration-200 hover:-translate-y-1 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-accent/40 ${
        selected
          ? "card-selected border-accent bg-bg-card"
          : "border-border bg-bg-card hover:border-accent/30"
      }`}
      style={style}
      aria-pressed={selected}
      aria-label={`${element.name} - ${selected ? "선택됨" : "선택하려면 클릭"}`}
    >
      {/* 선택 체크 */}
      <div
        className={`absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full border-2 transition-all ${
          selected
            ? "border-accent bg-accent text-white"
            : "border-border bg-bg-secondary group-hover:border-accent/40"
        }`}
      >
        {selected && <span className="text-xs font-bold">✓</span>}
      </div>

      {/* 배지 */}
      <span
        className={`inline-block rounded-md px-2.5 py-1 text-xs font-bold font-outfit ${badge.bg}`}
        style={{ color: badge.color }}
      >
        {badge.label}
      </span>

      {/* 미리보기 영역 */}
      <div className="mt-3 mb-3 min-h-[80px]">
        <PreviewRenderer element={element} />
      </div>

      {/* 이름 + 설명 */}
      <h3 className="text-sm font-bold text-text-primary font-noto line-clamp-1">
        {element.name}
      </h3>
      <p className="mt-1 text-xs text-text-secondary font-noto line-clamp-2 leading-relaxed">
        {element.description}
      </p>
    </button>
  );
};

// 타입별 미리보기 렌더링
const PreviewRenderer = ({ element }: { element: DesignElement }) => {
  switch (element.type) {
    case "color": {
      const colors = (element.details as ColorDetails).colors || [];
      return (
        <div className="flex flex-wrap gap-2">
          {colors.map((color, i) => (
            <div key={i} className="flex flex-col items-center gap-1">
              <div
                className="h-10 w-10 rounded-lg shadow-inner border border-white/10"
                style={{ backgroundColor: color }}
                title={color}
              />
              <span className="text-[10px] text-text-secondary font-outfit">
                {color}
              </span>
            </div>
          ))}
        </div>
      );
    }

    case "text": {
      const details = element.details as TextDetails;
      return (
        <div>
          <p
            className="text-text-primary truncate"
            style={{
              fontFamily: details.fontFamily || "inherit",
              fontWeight: details.fontWeight || "400",
              fontSize: "18px",
            }}
          >
            {details.sampleText || "샘플 텍스트"}
          </p>
          <p className="mt-1.5 text-[11px] text-text-secondary font-outfit">
            {details.fontFamily} · {details.fontSize} · {details.fontWeight}
          </p>
        </div>
      );
    }

    case "image":
      return (
        <div className="flex items-center gap-3 rounded-xl bg-bg-secondary p-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#6c5ce7]/20 text-2xl">
            🖼️
          </div>
          <div className="text-xs text-text-secondary font-noto">
            <p>{(element.details as { position?: string }).position || "위치 정보"}</p>
            <p>{(element.details as { size?: string }).size || "크기 정보"}</p>
          </div>
        </div>
      );

    case "icon":
      return (
        <div className="flex items-center gap-3 rounded-xl bg-bg-secondary p-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#ff7675]/20 text-2xl">
            ⚡
          </div>
          <p className="text-xs text-text-secondary font-noto">
            {(element.details as { style?: string }).style || "아이콘 스타일"}
          </p>
        </div>
      );

    case "layout": {
      const layout = element.details as LayoutDetails;
      const cols = parseInt(layout.columns) || 3;
      return (
        <div className="rounded-xl bg-bg-secondary p-3">
          <div
            className="grid gap-1.5"
            style={{ gridTemplateColumns: `repeat(${Math.min(cols, 4)}, 1fr)` }}
          >
            {Array.from({ length: Math.min(cols, 4) }).map((_, i) => (
              <div
                key={i}
                className="h-8 rounded bg-[#a29bfe]/20 border border-[#a29bfe]/10"
              />
            ))}
          </div>
          <p className="mt-2 text-[11px] text-text-secondary font-noto">
            {layout.structure || "레이아웃 구조"}
          </p>
        </div>
      );
    }

    default:
      return null;
  }
};

export default ElementCard;
