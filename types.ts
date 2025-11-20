export type AspectRatio = '1:1' | '16:9' | '9:16' | '3:4' | '4:3';
export type MediaType = 'image' | 'video' | 'edit';

export interface ImageStyle {
  id: string;
  name: string;
  promptModifier: string;
  thumbnail: string;
}

export interface GeneratedImage {
  id: string;
  url: string; // Data URL or Blob URL
  prompt: string;
  negativePrompt?: string;
  style: string;
  aspectRatio: AspectRatio;
  timestamp: number;
  mediaType: MediaType;
}

export interface GenerationConfig {
  prompt: string;
  negativePrompt: string;
  styleId: string;
  aspectRatio: AspectRatio;
  mediaType: MediaType;
}