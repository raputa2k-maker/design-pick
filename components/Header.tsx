"use client";

interface HeaderProps {
  apiKeySet: boolean;
  theme: "dark" | "light";
  onOpenApiModal: () => void;
  onToggleTheme: () => void;
}

const Header = ({ apiKeySet, theme, onOpenApiModal, onToggleTheme }: HeaderProps) => {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg-primary/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        {/* 로고 */}
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent text-white font-outfit font-bold text-lg">
            D
          </div>
          <h1 className="text-xl font-bold font-outfit text-text-primary">
            Design<span className="text-accent-light">Pick</span>
          </h1>
        </div>

        {/* 우측 버튼들 */}
        <div className="flex items-center gap-3">
          {/* 테마 토글 */}
          <button
            onClick={onToggleTheme}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-bg-card text-text-secondary hover:text-text-primary hover:border-accent/50 transition-all"
            aria-label={theme === "dark" ? "라이트 모드로 전환" : "다크 모드로 전환"}
          >
            {theme === "dark" ? "☀" : "☾"}
          </button>

          {/* API 키 설정 */}
          <button
            onClick={onOpenApiModal}
            className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-all ${
              apiKeySet
                ? "border-success/40 bg-success/10 text-success hover:bg-success/20"
                : "border-border bg-bg-card text-text-secondary hover:border-accent/50 hover:text-text-primary"
            }`}
            aria-label="API 키 설정"
          >
            <span className="text-base">🔑</span>
            <span className="hidden sm:inline">API 키 {apiKeySet ? "연결됨" : "설정"}</span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
