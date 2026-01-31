
export interface Entry {
  id: string;
  title: string;
  content: string;
  font: string;
  background: string;
  fontSize: number;
  textColor: string;
  coverImage?: string; // Base64 image data
  createdAt: number;
  soundId: string;
  isSoundEnabled: boolean;
  soundVolume: number; // 0 to 1
}

export interface BackgroundOption {
  id: string;
  name: string;
  type: 'color' | 'gradient' | 'image' | 'texture';
  value: string;
}

export interface FontOption {
  id: string;
  name: string;
  class: string;
}

export interface InkColor {
  id: string;
  name: string;
  value: string;
}

export interface SoundOption {
  id: string;
  name: string;
  url: string;
}
