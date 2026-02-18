"use client";

import { useState, useEffect } from "react";

const LOADING_MESSAGES = [
  { message: "이미지를 분석하고 있어요...", progress: 15 },
  { message: "색상 팔레트를 추출하고 있어요...", progress: 30 },
  { message: "타이포그래피를 확인하고 있어요...", progress: 45 },
  { message: "레이아웃 구조를 파악하고 있어요...", progress: 60 },
  { message: "아이콘과 이미지를 찾고 있어요...", progress: 75 },
  { message: "결과를 정리하고 있어요...", progress: 90 },
];

const LoadingView = () => {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setMessageIndex((prev) =>
        prev < LOADING_MESSAGES.length - 1 ? prev + 1 : prev
      );
    }, 2500);
    return () => clearInterval(timer);
  }, []);

  const current = LOADING_MESSAGES[messageIndex];

  return (
    <div className="animate-fade-in-up mx-auto flex max-w-md flex-col items-center gap-8 py-16">
      {/* 스피너 */}
      <div className="relative">
        <div className="h-20 w-20 rounded-full border-4 border-border" />
        <div className="absolute inset-0 h-20 w-20 animate-spin rounded-full border-4 border-transparent border-t-accent" />
        <div className="absolute inset-0 flex items-center justify-center text-2xl">
          ✨
        </div>
      </div>

      {/* 메시지 */}
      <div className="text-center">
        <p className="text-lg font-medium text-text-primary font-noto">
          AI가 디자인을 분석 중이에요
        </p>
        <p className="mt-2 text-sm text-accent-light font-noto transition-all duration-300">
          {current.message}
        </p>
      </div>

      {/* 프로그레스 바 */}
      <div className="w-full max-w-xs">
        <div className="h-2 w-full overflow-hidden rounded-full bg-bg-card">
          <div
            className="progress-bar h-full rounded-full"
            style={{ width: `${current.progress}%` }}
          />
        </div>
        <p className="mt-2 text-center text-xs text-text-secondary font-outfit">
          {current.progress}%
        </p>
      </div>
    </div>
  );
};

export default LoadingView;
