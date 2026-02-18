import { DesignElement } from "./types";

// Gemini 분석 프롬프트
export const ANALYSIS_PROMPT = `You are a professional web design analyst. Analyze this webpage screenshot and extract ALL visual design elements.

Return a JSON array of design elements. Each element:
- "id": unique string (e.g., "el_1")
- "type": "image" | "color" | "text" | "icon" | "layout"
- "name": Korean name (e.g., "메인 배너 이미지", "주요 색상 팔레트")
- "description": Korean description (1-2 sentences)
- "details": type-specific data:
  - color: { "colors": ["#hex1", "#hex2", ...] } (최대 6개)
  - text: { "fontFamily", "fontSize", "fontWeight", "sampleText" }
  - image: { "position", "size", "description" }
  - icon: { "style", "position", "description" }
  - layout: { "structure", "columns", "description" }

최소 추출 항목:
1. 색상 팔레트 (모든 주요 색상)
2. 타이포그래피 스타일 (제목, 본문 등)
3. 메인 이미지/배너
4. 아이콘 (있는 경우)
5. 전체 레이아웃 구조
6. 버튼 스타일
7. 네비게이션 구조

IMPORTANT: Return ONLY the JSON array. No markdown, no explanation.`;

// Gemini API 응답에서 JSON 배열 파싱
export const parseGeminiResponse = (text: string): DesignElement[] => {
  // 마크다운 코드 펜스 제거
  let cleaned = text.trim();
  cleaned = cleaned.replace(/^```(?:json)?\s*\n?/i, "");
  cleaned = cleaned.replace(/\n?```\s*$/i, "");
  cleaned = cleaned.trim();

  // 직접 JSON 파싱 시도
  try {
    const parsed = JSON.parse(cleaned);
    if (Array.isArray(parsed)) return parsed;
    if (parsed.elements && Array.isArray(parsed.elements)) return parsed.elements;
  } catch {
    // 정규식으로 JSON 배열 추출 시도
    const arrayMatch = cleaned.match(/\[[\s\S]*\]/);
    if (arrayMatch) {
      try {
        return JSON.parse(arrayMatch[0]);
      } catch {
        // 파싱 실패
      }
    }
  }

  throw new Error("AI 응답을 분석할 수 없습니다. 다시 시도해주세요.");
};
