"use client";

import { DesignElement, ExportFormat } from "@/lib/types";
import { exportForCanva, exportAllAsPng, exportAllAsSvg } from "@/lib/export";

interface ExportPanelProps {
  selectedElements: DesignElement[];
  onBack: () => void;
  onToast: (type: "success" | "error" | "info", message: string) => void;
}

const EXPORT_OPTIONS: {
  format: ExportFormat;
  icon: string;
  title: string;
  description: string;
  accent: string;
}[] = [
  {
    format: "canva",
    icon: "🎨",
    title: "Canva에서 열기",
    description: "요약 PNG를 다운로드한 뒤 Canva 에디터에서 자유롭게 편집하세요.",
    accent: "border-accent hover:bg-accent/10",
  },
  {
    format: "png",
    icon: "📸",
    title: "PNG 다운로드",
    description: "선택한 요소를 개별 PNG 파일로 다운로드합니다.",
    accent: "border-success hover:bg-success/10",
  },
  {
    format: "svg",
    icon: "✏️",
    title: "SVG 다운로드",
    description: "벡터 형식으로 다운로드하여 크기 조절이 자유롭습니다.",
    accent: "border-warning hover:bg-warning/10",
  },
];

const ExportPanel = ({ selectedElements, onBack, onToast }: ExportPanelProps) => {
  const handleExport = async (format: ExportFormat) => {
    try {
      switch (format) {
        case "canva":
          await exportForCanva(selectedElements);
          onToast("info", "PNG를 다운로드했어요. Canva에 업로드해주세요!");
          break;
        case "png":
          await exportAllAsPng(selectedElements);
          onToast("success", `${selectedElements.length}개 PNG 파일을 다운로드했어요!`);
          break;
        case "svg":
          await exportAllAsSvg(selectedElements);
          onToast("success", `${selectedElements.length}개 SVG 파일을 다운로드했어요!`);
          break;
      }
    } catch {
      onToast("error", "내보내기 중 문제가 발생했어요. 다시 시도해주세요.");
    }
  };

  return (
    <div className="animate-fade-in-up mx-auto max-w-2xl">
      <div className="mb-8 text-center">
        <h2 className="text-2xl font-bold text-text-primary font-noto">
          내보내기 방법을 선택하세요
        </h2>
        <p className="mt-2 text-sm text-text-secondary font-noto">
          {selectedElements.length}개 요소가 선택되었습니다
        </p>
      </div>

      <div className="grid gap-4">
        {EXPORT_OPTIONS.map((option) => (
          <button
            key={option.format}
            onClick={() => handleExport(option.format)}
            className={`group flex items-start gap-5 rounded-2xl border-2 bg-bg-card p-6 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg ${option.accent}`}
          >
            <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-xl bg-bg-secondary text-2xl group-hover:scale-110 transition-transform">
              {option.icon}
            </div>
            <div>
              <h3 className="text-lg font-bold text-text-primary font-noto">
                {option.title}
              </h3>
              <p className="mt-1 text-sm text-text-secondary font-noto leading-relaxed">
                {option.description}
              </p>
            </div>
          </button>
        ))}
      </div>

      {/* 뒤로가기 */}
      <div className="mt-8 text-center">
        <button
          onClick={onBack}
          className="text-sm text-text-secondary hover:text-accent-light transition-colors font-noto"
        >
          ← 요소 선택으로 돌아가기
        </button>
      </div>
    </div>
  );
};

export default ExportPanel;
