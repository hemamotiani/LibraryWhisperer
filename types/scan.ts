export type BoundingBoxHint = { x: number; y: number; width: number; height: number };
export type IdentifiedBook = { title: string; author: string; genre: string; boundingBoxHint: BoundingBoxHint };
export type HighlightPick = { title: string; why: string };
export type RecommendationMode = 'taste' | 'mood';
export type ScanState = {
  imageUri: string; imageBase64: string; imageWidth: number; imageHeight: number;
  books: IdentifiedBook[]; picks: HighlightPick[]; mode: RecommendationMode; mood: string;
};
