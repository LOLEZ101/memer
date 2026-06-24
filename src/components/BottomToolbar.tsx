'use client';

import { useRef, useState } from 'react';
import type Konva from 'konva';

type BottomToolbarProps = {
  stageRef: React.RefObject<Konva.Stage | null>;
  hasImage: boolean;
  hasSelection: boolean;
  isPosting?: boolean;
  onAddText: () => void;
  onDeleteText: () => void;
  onImageSelect: (file: File) => void;
  onPost: () => void;
};

function ToolbarIcon({
  children,
  label,
  disabled,
  onClick,
  onMouseDown,
  variant = 'default',
}: {
  children: React.ReactNode;
  label: string;
  disabled?: boolean;
  onClick?: () => void;
  onMouseDown?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  variant?: 'default' | 'danger' | 'accent';
}) {
  return (
    <button
      type="button"
      className={`toolbar-btn toolbar-btn--${variant}`}
      disabled={disabled}
      onClick={onClick}
      onMouseDown={onMouseDown}
      aria-label={label}
      title={label}
    >
      {children}
    </button>
  );
}

export function BottomToolbar({
  stageRef,
  hasImage,
  hasSelection,
  isPosting = false,
  onAddText,
  onDeleteText,
  onImageSelect,
  onPost,
}: BottomToolbarProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = (file: File | undefined) => {
    if (file?.type.startsWith('image/')) {
      onImageSelect(file);
    }
  };

  const handleDownload = () => {
    const stage = stageRef.current;
    if (!stage) return;

    const dataUrl = stage.toDataURL({ pixelRatio: 2 });
    const link = document.createElement('a');
    link.download = 'meme.png';
    link.href = dataUrl;
    link.click();
  };

  return (
    <div className="bottom-toolbar">
      <div
        className={`bottom-toolbar-inner ${isDragging ? 'bottom-toolbar-inner--dragging' : ''}`}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          handleFile(e.dataTransfer.files[0]);
        }}
      >
        <ToolbarIcon label="Add text" disabled={!hasImage} onClick={onAddText}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M6 4h12v3H6V4zm0 5h8v11H6V9zm10 0h2v11h-2V9z"
              fill="currentColor"
            />
          </svg>
        </ToolbarIcon>

        {hasSelection && (
          <>
            <span className="toolbar-divider" aria-hidden="true" />
            <ToolbarIcon
              label="Delete selected"
              disabled={!hasImage}
              onClick={onDeleteText}
              variant="danger"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M9 3h6l1 2h4v2H4V5h4l1-2zm1 6h2v9h-2V9zm4 0h2v9h-2V9zM7 9h2v9H7V9z"
                  fill="currentColor"
                />
              </svg>
            </ToolbarIcon>
          </>
        )}

        <span className="toolbar-divider" aria-hidden="true" />

        <ToolbarIcon label="Upload image" onClick={() => inputRef.current?.click()}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M5 19h14a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-3.2l-1.4-1.4A2 2 0 0 0 12.8 3h-1.6a2 2 0 0 0-1.4.6L8.4 5H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2zm7-2a5 5 0 1 1 0-10 5 5 0 0 1 0 10z"
              fill="currentColor"
            />
          </svg>
        </ToolbarIcon>

        <span className="toolbar-divider" aria-hidden="true" />

        <ToolbarIcon
          label="Post meme"
          disabled={!hasImage || isPosting}
          onMouseDown={(event) => event.preventDefault()}
          onClick={onPost}
          variant="accent"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </ToolbarIcon>

        <ToolbarIcon
          label="Download meme"
          disabled={!hasImage}
          onClick={handleDownload}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M12 3v12m0 0l4-4m-4 4l-4-4M5 21h14"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </ToolbarIcon>

        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden-input"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
      </div>
    </div>
  );
}
