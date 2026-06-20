export type TextBlock = {
  id: string;
  content: string;
  x: number;
  y: number;
  fontSize: number;
  color: string;
  rotation: number;
};

export const DEFAULT_FONT_SIZE = 48;
export const DEFAULT_TEXT_COLOR = '#ffffff';
export const MIN_FONT_SIZE = 16;
export const MAX_FONT_SIZE = 200;
export const MAX_CANVAS_WIDTH = 800;
