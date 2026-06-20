export type MemeTemplate = {
  id: string;
  name: string;
  url: string;
};

function formatTemplateName(filename: string): string {
  const base = filename.replace(/\.[^.]+$/, '');
  if (/^[0-9a-f-]{36}$/i.test(base)) return 'Custom template';
  return base
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

// Add filenames here when you drop new images into public/temps/
const TEMPLATE_FILES = [
  '30b1gx.jpg',
  '3a11bfce-d912-452c-99e3-9d2ad55852c6.png',
  'IMG_7501.jpg',
  'best-meme-templates-07.webp',
  'two-buttons.jpg',
] as const;

export const MEME_TEMPLATES: MemeTemplate[] = TEMPLATE_FILES.map((file) => ({
  id: file.replace(/\.[^.]+$/, ''),
  name: formatTemplateName(file),
  url: `/temps/${file}`,
}));
