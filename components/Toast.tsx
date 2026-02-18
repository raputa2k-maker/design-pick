"use client";

import { useEffect } from "react";
import { ToastMessage } from "@/lib/types";

interface ToastProps {
  toasts: ToastMessage[];
  onRemove: (id: string) => void;
}

const ICONS: Record<ToastMessage["type"], string> = {
  success: "✓",
  error: "✕",
  info: "ℹ",
};

const Toast = ({ toasts, onRemove }: ToastProps) => {
  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3" aria-live="polite">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onRemove={onRemove} />
      ))}
    </div>
  );
};

const ToastItem = ({
  toast,
  onRemove,
}: {
  toast: ToastMessage;
  onRemove: (id: string) => void;
}) => {
  useEffect(() => {
    const timer = setTimeout(() => onRemove(toast.id), 4000);
    return () => clearTimeout(timer);
  }, [toast.id, onRemove]);

  const bgColor = {
    success: "bg-success/20 border-success/40",
    error: "bg-danger/20 border-danger/40",
    info: "bg-accent/20 border-accent/40",
  }[toast.type];

  const iconColor = {
    success: "text-success",
    error: "text-danger",
    info: "text-accent-light",
  }[toast.type];

  return (
    <div
      className={`animate-slide-up flex items-center gap-3 rounded-xl border px-5 py-3.5 backdrop-blur-sm ${bgColor}`}
      role="alert"
    >
      <span className={`text-lg font-bold ${iconColor}`}>{ICONS[toast.type]}</span>
      <p className="text-sm text-text-primary font-noto">{toast.message}</p>
      <button
        onClick={() => onRemove(toast.id)}
        className="ml-2 text-text-secondary hover:text-text-primary transition-colors"
        aria-label="알림 닫기"
      >
        ✕
      </button>
    </div>
  );
};

export default Toast;
