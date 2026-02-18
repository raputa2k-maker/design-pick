"use client";

import { useState, useRef, useCallback } from "react";

interface UploadZoneProps {
  onImageReady: (base64: string, preview: string) => void;
}

const MAX_SIZE_MB = 20;
const ACCEPTED_TYPES = ["image/png", "image/jpeg", "image/webp"];

const UploadZone = ({ onImageReady }: UploadZoneProps) => {
  const [isDragging, setIsDragging] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [urlMode, setUrlMode] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFile = useCallback(
    (file: File) => {
      setError(null);

      if (!ACCEPTED_TYPES.includes(file.type)) {
        setError("PNG, JPG, WebP 형식만 지원합니다.");
        return;
      }

      if (file.size > MAX_SIZE_MB * 1024 * 1024) {
        setError(`파일 크기가 ${MAX_SIZE_MB}MB를 초과합니다.`);
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setPreview(result);
        setFileName(file.name);
        // base64 데이터 (data:image/... 접두사 포함)
        onImageReady(result, result);
      };
      reader.readAsDataURL(file);
    },
    [onImageReady]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) processFile(file);
    },
    [processFile]
  );

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) processFile(file);
    },
    [processFile]
  );

  const handleRemove = () => {
    setPreview(null);
    setFileName(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // 미리보기 상태
  if (preview) {
    return (
      <div className="animate-fade-in-up mx-auto max-w-2xl">
        <div className="relative overflow-hidden rounded-2xl border border-border bg-bg-card">
          <img
            src={preview}
            alt="업로드된 이미지 미리보기"
            className="w-full object-contain max-h-[400px]"
          />
          <div className="absolute bottom-0 left-0 right-0 flex items-center justify-between bg-gradient-to-t from-black/70 to-transparent p-4">
            <span className="text-sm text-white/80 font-noto truncate max-w-[60%]">
              {fileName}
            </span>
            <button
              onClick={handleRemove}
              className="rounded-lg bg-danger/80 px-3 py-1.5 text-sm text-white hover:bg-danger transition-colors font-noto"
              aria-label="이미지 제거"
            >
              제거
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in-up mx-auto max-w-2xl">
      {/* 업로드 영역 */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => !urlMode && fileInputRef.current?.click()}
        className={`relative flex min-h-[280px] cursor-pointer flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed p-8 transition-all ${
          isDragging
            ? "drag-highlight border-accent bg-accent/5"
            : "border-border bg-bg-card hover:border-accent/50 hover:bg-bg-card/80"
        }`}
        role="button"
        tabIndex={0}
        aria-label="이미지 업로드 영역. 클릭하거나 파일을 드래그하세요."
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            fileInputRef.current?.click();
          }
        }}
      >
        <div className="text-5xl">
          {isDragging ? "📥" : "🖼️"}
        </div>
        <div className="text-center">
          <p className="text-lg font-medium text-text-primary font-noto">
            {isDragging ? "여기에 놓으세요!" : "스크린샷을 드래그하거나 클릭해서 업로드"}
          </p>
          <p className="mt-1 text-sm text-text-secondary font-noto">
            PNG, JPG, WebP (최대 {MAX_SIZE_MB}MB)
          </p>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".png,.jpg,.jpeg,.webp"
          onChange={handleFileSelect}
          className="hidden"
          aria-hidden="true"
        />
      </div>

      {/* URL 입력 (향후 확장) */}
      <div className="mt-4">
        <button
          onClick={() => setUrlMode(!urlMode)}
          className="text-sm text-text-secondary hover:text-accent-light transition-colors font-noto"
        >
          {urlMode ? "← 파일 업로드로 돌아가기" : "URL로 입력하기 →"}
        </button>

        {urlMode && (
          <div className="mt-3 flex gap-2">
            <input
              type="url"
              placeholder="https://example.com"
              className="flex-1 rounded-xl border border-border bg-bg-card px-4 py-3 text-sm text-text-primary placeholder:text-text-secondary/50 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 transition-all font-outfit"
              aria-label="웹페이지 URL 입력"
              disabled
            />
            <button
              className="rounded-xl bg-bg-card border border-border px-4 py-3 text-sm text-text-secondary cursor-not-allowed font-noto"
              disabled
              title="향후 지원 예정"
            >
              캡처
            </button>
          </div>
        )}
        {urlMode && (
          <p className="mt-2 text-xs text-warning font-noto">
            URL 캡처 기능은 준비 중입니다. 스크린샷을 직접 올려주세요.
          </p>
        )}
      </div>

      {/* 에러 메시지 */}
      {error && (
        <div className="mt-4 rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger font-noto" role="alert">
          {error}
        </div>
      )}
    </div>
  );
};

export default UploadZone;
