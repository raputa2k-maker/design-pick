import { NextRequest, NextResponse } from "next/server";
import { ANALYSIS_PROMPT, parseGeminiResponse } from "@/lib/gemini";

// Vercel 서버리스 함수 최대 실행 시간 설정
export const maxDuration = 60;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { image, apiKey: clientKey } = body as {
      image: string;
      apiKey?: string;
    };

    if (!image) {
      return NextResponse.json(
        { error: "이미지가 필요합니다." },
        { status: 400 }
      );
    }

    // 서버 환경변수 우선, 없으면 클라이언트 키 사용
    const apiKey = process.env.GEMINI_API_KEY || clientKey;
    if (!apiKey) {
      return NextResponse.json(
        { error: "API 키가 설정되지 않았습니다. 설정에서 Gemini API 키를 입력해주세요." },
        { status: 401 }
      );
    }

    const model = process.env.GEMINI_MODEL || "gemini-3-flash-preview";

    // base64 데이터 추출 (data:image/... 접두사 제거)
    const base64Match = image.match(/^data:image\/(\w+);base64,(.+)$/);
    let mimeType = "image/png";
    let base64Data = image;

    if (base64Match) {
      mimeType = `image/${base64Match[1]}`;
      base64Data = base64Match[2];
    }

    // Gemini API 호출 (타임아웃 50초)
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 50000);

    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

    let geminiResponse: Response;
    try {
      geminiResponse = await fetch(geminiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: ANALYSIS_PROMPT },
                {
                  inlineData: {
                    mimeType,
                    data: base64Data,
                  },
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.2,
            maxOutputTokens: 8192,
          },
        }),
        signal: controller.signal,
      });
    } catch (fetchError) {
      if (fetchError instanceof DOMException && fetchError.name === "AbortError") {
        return NextResponse.json(
          { error: "AI 응답 시간이 초과되었습니다. 다시 시도해주세요." },
          { status: 504 }
        );
      }
      throw fetchError;
    } finally {
      clearTimeout(timeout);
    }

    if (!geminiResponse.ok) {
      // 에러 응답 텍스트를 안전하게 읽기
      let errorMessage = "Gemini API 호출에 실패했습니다.";
      try {
        const errorText = await geminiResponse.text();
        const errorData = JSON.parse(errorText);
        errorMessage = errorData?.error?.message || errorMessage;
      } catch {
        // JSON 파싱 실패 시 기본 메시지 사용
      }

      if (geminiResponse.status === 401 || geminiResponse.status === 403) {
        return NextResponse.json(
          { error: "API 키가 유효하지 않습니다. 올바른 키를 입력해주세요." },
          { status: 401 }
        );
      }

      if (geminiResponse.status === 429) {
        return NextResponse.json(
          { error: "API 요청 한도를 초과했습니다. 잠시 후 다시 시도해주세요." },
          { status: 429 }
        );
      }

      if (geminiResponse.status === 503) {
        return NextResponse.json(
          { error: "AI 모델 서버가 일시적으로 과부하 상태입니다. 잠시 후 다시 시도해주세요." },
          { status: 503 }
        );
      }

      return NextResponse.json(
        { error: `AI 분석 실패: ${errorMessage}` },
        { status: geminiResponse.status }
      );
    }

    const data = await geminiResponse.json();
    const textContent =
      data?.candidates?.[0]?.content?.parts?.[0]?.text || "";

    if (!textContent) {
      return NextResponse.json(
        { error: "AI가 응답을 생성하지 못했습니다. 다시 시도해주세요." },
        { status: 500 }
      );
    }

    // 응답 파싱
    const elements = parseGeminiResponse(textContent);

    return NextResponse.json({ elements });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "알 수 없는 오류가 발생했습니다.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
