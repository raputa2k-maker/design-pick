"use client";

import { WizardStep } from "@/lib/types";

interface StepIndicatorProps {
  currentStep: WizardStep;
}

const STEPS = [
  { step: 1 as const, label: "업로드", icon: "📤" },
  { step: 2 as const, label: "확인", icon: "🔍" },
  { step: 3 as const, label: "내보내기", icon: "📦" },
];

const StepIndicator = ({ currentStep }: StepIndicatorProps) => {
  return (
    <nav className="flex items-center justify-center gap-2 py-6" aria-label="진행 단계">
      {STEPS.map(({ step, label, icon }, idx) => {
        const isActive = currentStep === step;
        const isCompleted = currentStep > step;

        return (
          <div key={step} className="flex items-center">
            {/* 단계 원형 */}
            <div
              className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-all ${
                isActive
                  ? "bg-accent text-white shadow-lg shadow-accent/30"
                  : isCompleted
                  ? "bg-success/20 text-success"
                  : "bg-bg-card text-text-secondary border border-border"
              }`}
              aria-current={isActive ? "step" : undefined}
            >
              <span>{isCompleted ? "✓" : icon}</span>
              <span className="hidden sm:inline font-noto">{label}</span>
            </div>

            {/* 연결선 */}
            {idx < STEPS.length - 1 && (
              <div
                className={`mx-2 h-px w-8 sm:w-12 transition-colors ${
                  isCompleted ? "bg-success" : "bg-border"
                }`}
              />
            )}
          </div>
        );
      })}
    </nav>
  );
};

export default StepIndicator;
