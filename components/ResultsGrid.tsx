"use client";

import { DesignElement } from "@/lib/types";
import ElementCard from "./ElementCard";

interface ResultsGridProps {
  elements: DesignElement[];
  selectedIds: Set<string>;
  onToggle: (id: string) => void;
  onSelectAll: () => void;
  onDeselectAll: () => void;
  onExport: () => void;
}

const ResultsGrid = ({
  elements,
  selectedIds,
  onToggle,
  onSelectAll,
  onDeselectAll,
  onExport,
}: ResultsGridProps) => {
  const allSelected = selectedIds.size === elements.length;
  const selectedCount = selectedIds.size;

  return (
    <div className="animate-fade-in-up">
      {/* 툴바 */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-bg-secondary p-4">
        <div className="flex items-center gap-3">
          <span className="text-sm text-text-secondary font-noto">
            총 <span className="font-bold text-text-primary">{elements.length}</span>개 요소 발견
          </span>
          <button
            onClick={allSelected ? onDeselectAll : onSelectAll}
            className="rounded-lg border border-border bg-bg-card px-3 py-1.5 text-xs font-medium text-text-secondary hover:text-text-primary hover:border-accent/40 transition-all font-noto"
          >
            {allSelected ? "전체 해제" : "전체 선택"}
          </button>
        </div>

        <button
          onClick={onExport}
          disabled={selectedCount === 0}
          className="rounded-xl bg-accent px-5 py-2.5 text-sm font-bold text-white hover:bg-accent/90 disabled:opacity-40 disabled:cursor-not-allowed transition-all animate-pulse-glow font-noto"
        >
          {selectedCount > 0
            ? `${selectedCount}개 내보내기 →`
            : "요소를 선택해주세요"}
        </button>
      </div>

      {/* 카드 그리드 */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {elements.map((element, idx) => (
          <ElementCard
            key={element.id}
            element={element}
            selected={selectedIds.has(element.id)}
            onToggle={() => onToggle(element.id)}
            style={{ animationDelay: `${idx * 0.08}s` }}
          />
        ))}
      </div>
    </div>
  );
};

export default ResultsGrid;
