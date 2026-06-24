'use client';

import { useEffect } from 'react';

type MemeLightboxProps = {
  imageUrl: string;
  onClose: () => void;
};

export function MemeLightbox({ imageUrl, onClose }: MemeLightboxProps) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  return (
    <div className="meme-lightbox" onClick={onClose} role="presentation">
      <button
        type="button"
        className="meme-lightbox-close"
        onClick={onClose}
        aria-label="Close"
      >
        ×
      </button>
      <img
        src={imageUrl}
        alt="Meme fullscreen"
        className="meme-lightbox-image"
        onClick={(e) => e.stopPropagation()}
      />
    </div>
  );
}
