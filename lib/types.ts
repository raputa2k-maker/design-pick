// 디자인 요소 타입 정의

export type ElementType = "image" | "color" | "text" | "icon" | "layout";

export interface ColorDetails {
  colors: string[];
}

export interface TextDetails {
  fontFamily: string;
  fontSize: string;
  fontWeight: string;
  sampleText: string;
}

export interface ImageDetails {
  position: string;
  size: string;
  description: string;
}

export interface IconDetails {
  style: string;
  position: string;
  description: string;
}

export interface LayoutDetails {
  structure: string;
  columns: string;
  description: string;
}

export type ElementDetails =
  | ColorDetails
  | TextDetails
  | ImageDetails
  | IconDetails
  | LayoutDetails;

export interface DesignElement {
  id: string;
  type: ElementType;
  name: string;
  description: string;
  details: ElementDetails;
}

export interface AnalyzeRequest {
  image: string; // base64
  apiKey?: string;
}

export interface AnalyzeResponse {
  elements: DesignElement[];
  error?: string;
}

export type WizardStep = 1 | 2 | 3;

export type ExportFormat = "canva" | "png" | "svg";

export interface ToastMessage {
  id: string;
  type: "success" | "error" | "info";
  message: string;
}
