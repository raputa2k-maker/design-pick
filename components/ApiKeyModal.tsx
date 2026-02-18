"use client";

import { useState, useEffect, useRef } from "react";

interface ApiKeyModalProps {
  isOpen: boolean;
  currentKey: string;
  onSave: (key: string) => void;
  onClose: () => void;
}

const ApiKeyModal = ({ isOpen, currentKey, onSave, onClose }: ApiKeyModalProps) => {
  const [key, setKey] = useState(currentKey);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setKey(currentKey);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen, currentKey]);

  // ESC 닫기
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSave = () => {
    onSave(key.trim());
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="API 키 설정"
    >
      <div className="animate-fade-in-up w-full max-w-md rounded-2xl border border-border bg-bg-secondary p-6 shadow-2xl mx-4">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold font-noto text-text-primary">
            🔑 Gemini API 키 설정
          </h2>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-text-secondary hover:bg-bg-card hover:text-text-primary transition-all"
            aria-label="닫기"
          >
            ✕
          </button>
        </div>

        <p className="mb-4 text-sm text-text-secondary font-noto leading-relaxed">
          Google AI Studio에서 발급받은 API 키를 입력해주세요.
          <br />
          키는 브라우저에 안전하게 저장됩니다.
        </p>

        <input
          ref={inputRef}
          type="password"
          value={key}
          onChange={(e) => setKey(e.target.value)}
          placeholder="AIza..."
          className="w-full rounded-xl border border-border bg-bg-card px-4 py-3 text-sm text-text-primary placeholder:text-text-secondary/50 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 transition-all font-outfit"
          aria-label="API 키 입력"
        />

        <a
          href="https://aistudio.google.com/app/apikey"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-block text-sm text-accent-light hover:text-accent transition-colors font-noto"
        >
          → Google AI Studio에서 API 키 발급받기
        </a>

        <div className="mt-6 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 rounded-xl border border-border px-4 py-2.5 text-sm font-medium text-text-secondary hover:bg-bg-card transition-all font-noto"
          >
            취소
          </button>
          <button
            onClick={handleSave}
            disabled={!key.trim()}
            className="flex-1 rounded-xl bg-accent px-4 py-2.5 text-sm font-medium text-white hover:bg-accent/90 disabled:opacity-40 disabled:cursor-not-allowed transition-all font-noto"
          >
            저장
          </button>
        </div>
      </div>
    </div>
  );
};

export default ApiKeyModal;
