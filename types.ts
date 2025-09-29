
export interface ImageFile {
  file: File;
  dataUrl: string;
}

export interface StyleAnalysis {
  skinTone: string;
  bodyShape: string;
  currentStyle: string;
  clothingRecommendations: string[];
  hairstyleRecommendations: string[];
}

export enum Theme {
  Casual = "데일리 캐주얼",
  Office = "비즈니스 세미 정장",
  Party = "로맨틱 파티룩",
  ChicModern = "시크 모던",
  VintageRetro = "빈티지 레트로",
  Street = "스트릿 패션",
}

export enum AppState {
  Idle,
  Analyzing,
  Success,
  Error,
}
