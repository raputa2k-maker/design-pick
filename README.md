# DesignPick — 웹 디자인 요소 추출

웹페이지 스크린샷에서 AI가 디자인 요소(색상, 타이포그래피, 레이아웃, 이미지, 아이콘 등)를 자동 추출하고, Canva에서 편집 가능한 형식으로 내보내는 웹앱입니다.

## 설치 및 실행

### 1. 의존성 설치

```bash
pnpm install
```

### 2. 환경변수 설정

`.env.local.example` 파일을 `.env.local`로 복사하고 Gemini API 키를 입력합니다.

```bash
cp .env.local.example .env.local
```

```env
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-2.0-flash
```

API 키는 [Google AI Studio](https://aistudio.google.com/app/apikey)에서 발급받을 수 있습니다.

> 서버 환경변수 없이도, 앱 내 설정 버튼에서 API 키를 직접 입력할 수 있습니다.

### 3. 개발 서버 실행

```bash
pnpm dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000)을 열어주세요.

## 사용 방법

1. **업로드**: 마음에 드는 웹사이트의 스크린샷을 드래그앤드롭 또는 파일 선택으로 업로드
2. **확인**: AI가 추출한 디자인 요소를 확인하고 원하는 요소를 선택
3. **내보내기**: Canva에서 열기, PNG 다운로드, SVG 다운로드 중 선택

## 기술 스택

- **프레임워크**: Next.js 14 (App Router)
- **언어**: TypeScript 5
- **스타일링**: Tailwind CSS 3
- **AI**: Google Gemini API
- **패키지 매니저**: pnpm

## 프로젝트 구조

```
designpick/
├── app/
│   ├── layout.tsx          # 루트 레이아웃
│   ├── page.tsx            # 메인 페이지 (3단계 위저드)
│   ├── globals.css         # 글로벌 스타일 + CSS 변수
│   └── api/analyze/
│       └── route.ts        # Gemini API 서버 라우트
├── components/
│   ├── Header.tsx          # 헤더
│   ├── StepIndicator.tsx   # 3단계 진행 표시
│   ├── UploadZone.tsx      # 이미지 업로드
│   ├── LoadingView.tsx     # 분석 중 로딩
│   ├── ElementCard.tsx     # 디자인 요소 카드
│   ├── ResultsGrid.tsx     # 결과 그리드
│   ├── ExportPanel.tsx     # 내보내기 옵션
│   ├── ApiKeyModal.tsx     # API 키 설정
│   └── Toast.tsx           # 알림 토스트
├── lib/
│   ├── types.ts            # 타입 정의
│   ├── gemini.ts           # Gemini 프롬프트 + 파싱
│   └── export.ts           # PNG/SVG/Canva 내보내기
└── .env.local.example      # 환경변수 예시
```
