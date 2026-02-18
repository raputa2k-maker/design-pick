"use client";

import { useState, useCallback, useEffect } from "react";
import {
  WizardStep,
  DesignElement,
  ToastMessage,
  AnalyzeResponse,
} from "@/lib/types";
import Header from "@/components/Header";
import StepIndicator from "@/components/StepIndicator";
import UploadZone from "@/components/UploadZone";
import LoadingView from "@/components/LoadingView";
import ResultsGrid from "@/components/ResultsGrid";
import ExportPanel from "@/components/ExportPanel";
import ApiKeyModal from "@/components/ApiKeyModal";
import Toast from "@/components/Toast";

const API_KEY_STORAGE_KEY = "designpick_api_key";
const API_TIMEOUT_MS = 120000; // 2분 타임아웃

export default function Home() {
  // 위저드 상태
  const [step, setStep] = useState<WizardStep>(1);
  const [isLoading, setIsLoading] = useState(false);
  const [analyzeError, setAnalyzeError] = useState<string | null>(null);

  // 이미지 상태
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [hasImage, setHasImage] = useState(false);

  // 분석 결과
  const [elements, setElements] = useState<DesignElement[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // API 키 & 테마
  const [apiKey, setApiKey] = useState("");
  const [apiModalOpen, setApiModalOpen] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  // 토스트
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // 초기화: localStorage에서 API 키, 테마 로드
  useEffect(() => {
    const savedKey = localStorage.getItem(API_KEY_STORAGE_KEY) || "";
    setApiKey(savedKey);
    const savedTheme = localStorage.getItem("designpick_theme") as "dark" | "light" | null;
    if (savedTheme) {
      setTheme(savedTheme);
      document.documentElement.setAttribute("data-theme", savedTheme);
    } else if (window.matchMedia("(prefers-color-scheme: light)").matches) {
      setTheme("light");
      document.documentElement.setAttribute("data-theme", "light");
    }
  }, []);

  // 토스트 추가
  const addToast = useCallback(
    (type: ToastMessage["type"], message: string) => {
      const id = Date.now().toString() + Math.random().toString(36).slice(2);
      setToasts((prev) => [...prev, { id, type, message }]);
    },
    []
  );

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // 테마 토글
  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem("designpick_theme", next);
      return next;
    });
  }, []);

  // API 키 저장
  const handleSaveApiKey = useCallback(
    (key: string) => {
      setApiKey(key);
      localStorage.setItem(API_KEY_STORAGE_KEY, key);
      addToast("success", key ? "API 키가 저장되었습니다." : "API 키가 제거되었습니다.");
    },
    [addToast]
  );

  // 이미지 업로드 완료
  const handleImageReady = useCallback((base64: string) => {
    setImageBase64(base64);
    setHasImage(true);
    setAnalyzeError(null);
  }, []);

  // 이미지 제거
  const handleImageRemove = useCallback(() => {
    setImageBase64(null);
    setHasImage(false);
    setAnalyzeError(null);
  }, []);

  // AI 분석 시작
  const handleAnalyze = useCallback(async () => {
    if (!imageBase64) return;

    setIsLoading(true);
    setAnalyzeError(null);
    setStep(2);

    // 타임아웃 컨트롤러
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), API_TIMEOUT_MS);

    try {
      // 이미지 리사이즈 (Vercel 요청 크기 제한 4.5MB 대응)
      const resizedImage = await resizeImageIfNeeded(imageBase64, 1600);

      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          image: resizedImage,
          apiKey: apiKey || undefined,
        }),
        signal: controller.signal,
      });

      // 응답이 JSON인지 확인 (Vercel 에러 시 HTML/텍스트 반환 가능)
      const contentType = response.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) {
        throw new Error(
          "서버 요청에 실패했습니다. 이미지 크기가 너무 크거나 서버에 문제가 있습니다. 더 작은 이미지로 시도해주세요."
        );
      }

      const data: AnalyzeResponse = await response.json();

      if (!response.ok || data.error) {
        throw new Error(data.error || "분석에 실패했습니다.");
      }

      if (!data.elements || data.elements.length === 0) {
        throw new Error("추출된 디자인 요소가 없습니다. 다른 이미지로 시도해주세요.");
      }

      setElements(data.elements);
      setSelectedIds(new Set(data.elements.map((el) => el.id)));
      addToast("success", `${data.elements.length}개 디자인 요소를 발견했어요!`);
    } catch (error) {
      let message = "알 수 없는 오류가 발생했습니다.";
      if (error instanceof DOMException && error.name === "AbortError") {
        message = "분석 시간이 초과되었습니다. 더 작은 이미지로 다시 시도해주세요.";
      } else if (error instanceof Error) {
        message = error.message;
      }
      setAnalyzeError(message);
      addToast("error", message);
      setStep(1);
    } finally {
      clearTimeout(timeout);
      setIsLoading(false);
    }
  }, [imageBase64, apiKey, addToast]);

  // 요소 선택 토글
  const handleToggle = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const handleSelectAll = useCallback(() => {
    setSelectedIds(new Set(elements.map((el) => el.id)));
  }, [elements]);

  const handleDeselectAll = useCallback(() => {
    setSelectedIds(new Set());
  }, []);

  // 내보내기 단계 진입
  const handleGoToExport = useCallback(() => {
    if (selectedIds.size === 0) {
      addToast("info", "내보낼 요소를 하나 이상 선택해주세요.");
      return;
    }
    setStep(3);
  }, [selectedIds.size, addToast]);

  // 키보드 단축키
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (step !== 2 || isLoading) return;

      if ((e.ctrlKey || e.metaKey) && e.key === "a") {
        e.preventDefault();
        handleSelectAll();
      }
      if (e.key === "Escape") {
        handleDeselectAll();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [step, isLoading, handleSelectAll, handleDeselectAll]);

  // 선택된 요소 배열
  const selectedElements = elements.filter((el) => selectedIds.has(el.id));

  return (
    <div className="min-h-screen bg-bg-primary">
      <Header
        apiKeySet={!!apiKey}
        theme={theme}
        onOpenApiModal={() => setApiModalOpen(true)}
        onToggleTheme={toggleTheme}
      />

      <StepIndicator currentStep={step} />

      <main className="mx-auto max-w-6xl px-4 pb-20">
        {/* Step 1: 업로드 */}
        {step === 1 && (
          <div>
            <div className="mb-8 text-center">
              <h2 className="text-3xl font-bold text-text-primary font-noto">
                웹 디자인을 분석해보세요
              </h2>
              <p className="mt-2 text-text-secondary font-noto">
                마음에 드는 웹사이트의 스크린샷을 업로드하면 AI가 디자인 요소를 추출합니다
              </p>
            </div>

            <UploadZone
              onImageReady={handleImageReady}
              onImageRemove={handleImageRemove}
            />

            {/* 에러 복구 메시지 */}
            {analyzeError && hasImage && (
              <div className="mx-auto mt-4 max-w-2xl rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-center text-sm text-danger font-noto">
                {analyzeError}
              </div>
            )}

            {hasImage && (
              <div className="mt-8 flex justify-center">
                <button
                  onClick={handleAnalyze}
                  className="rounded-2xl bg-accent px-8 py-4 text-lg font-bold text-white shadow-lg shadow-accent/30 hover:bg-accent/90 hover:shadow-xl hover:shadow-accent/40 active:scale-[0.98] transition-all animate-pulse-glow font-noto"
                >
                  ✨ {analyzeError ? "다시 분석하기" : "AI 디자인 분석 시작"}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Step 2: 로딩 또는 결과 */}
        {step === 2 && isLoading && <LoadingView />}

        {step === 2 && !isLoading && elements.length > 0 && (
          <ResultsGrid
            elements={elements}
            selectedIds={selectedIds}
            onToggle={handleToggle}
            onSelectAll={handleSelectAll}
            onDeselectAll={handleDeselectAll}
            onExport={handleGoToExport}
          />
        )}

        {/* Step 3: 내보내기 */}
        {step === 3 && (
          <ExportPanel
            selectedElements={selectedElements}
            onBack={() => setStep(2)}
            onToast={addToast}
          />
        )}
      </main>

      <ApiKeyModal
        isOpen={apiModalOpen}
        currentKey={apiKey}
        onSave={handleSaveApiKey}
        onClose={() => setApiModalOpen(false)}
      />

      <Toast toasts={toasts} onRemove={removeToast} />
    </div>
  );
}

// 이미지 리사이즈 (Vercel 서버리스 요청 크기 제한 대응)
const resizeImageIfNeeded = (
  base64: string,
  maxDimension: number
): Promise<string> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      if (img.width <= maxDimension && img.height <= maxDimension) {
        if (base64.length < 3 * 1024 * 1024) {
          resolve(base64);
          return;
        }
      }

      const canvas = document.createElement("canvas");
      const ratio = Math.min(maxDimension / img.width, maxDimension / img.height, 1);
      canvas.width = Math.round(img.width * ratio);
      canvas.height = Math.round(img.height * ratio);

      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(base64);
        return;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL("image/jpeg", 0.8));
    };
    img.onerror = () => resolve(base64);
    img.src = base64;
  });
};
