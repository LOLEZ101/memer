import { useRef, useState } from 'react';
import { MEME_TEMPLATES } from '../templates';

type ImageUploadProps = {
  onImageSelect: (file: File) => void;
  onTemplateSelect: (url: string) => void;
  hasImage: boolean;
  activeImageUrl: string | null;
};

export function ImageUpload({
  onImageSelect,
  onTemplateSelect,
  hasImage,
  activeImageUrl,
}: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = (file: File | undefined) => {
    if (file && file.type.startsWith('image/')) {
      onImageSelect(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFile(e.dataTransfer.files[0]);
  };

  const isCustomUpload = hasImage && activeImageUrl?.startsWith('blob:');

  return (
    <div className="control-group image-picker">
      <label className="control-label">Templates</label>
      <div className="template-grid">
        {MEME_TEMPLATES.map((template) => (
          <button
            key={template.id}
            type="button"
            className={`template-thumb ${activeImageUrl === template.url ? 'template-thumb--active' : ''}`}
            onClick={() => onTemplateSelect(template.url)}
            title={template.name}
          >
            <img src={template.url} alt={template.name} loading="lazy" />
          </button>
        ))}
      </div>

      <label className="control-label">Upload your own</label>
      <div
        className={`drop-zone ${isDragging ? 'drop-zone--active' : ''} ${isCustomUpload ? 'drop-zone--filled' : ''}`}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            inputRef.current?.click();
          }
        }}
      >
        <p>
          {isCustomUpload
            ? 'Click or drop to replace image'
            : hasImage
              ? 'Click or drop to use your own image'
              : 'Click or drop an image here'}
        </p>
        <span className="drop-zone-hint">JPG, PNG, GIF, WebP</span>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden-input"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />
    </div>
  );
}
