'use client';

import { useCallback, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import type Konva from 'konva';
import { BottomToolbar } from '@/components/BottomToolbar';
import { MemeCanvas, type MemeCanvasHandle } from '@/components/MemeCanvas';
import { TemplateSidebar } from '@/components/TemplateSidebar';
import { useAuthModal } from '@/hooks/useAuthModal';
import { useMemeState } from '@/hooks/useMemeState';
import { db } from '@/lib/db';
import { postMeme } from '@/lib/postMeme';
import { MAX_CANVAS_WIDTH } from '@/types';

function getErrorMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  if (typeof err === 'object' && err !== null && 'body' in err) {
    const body = (err as { body?: { message?: string } }).body;
    if (body?.message) return body.message;
  }
  return 'Failed to post meme';
}

function waitForPaint(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
  });
}

export function EditorView() {
  const router = useRouter();
  const { openAuthModal } = useAuthModal();
  const { user } = db.useAuth();
  const stageRef = useRef<Konva.Stage | null>(null);
  const canvasRef = useRef<MemeCanvasHandle>(null);
  const [canvasSize, setCanvasSize] = useState({ width: MAX_CANVAS_WIDTH, height: 400 });
  const [isPosting, setIsPosting] = useState(false);
  const [postError, setPostError] = useState<string | null>(null);

  const {
    imageUrl,
    textBlocks,
    selectedId,
    setImage,
    setImageFromUrl,
    updateBlock,
    deleteSelected,
    deleteBlock,
    selectBlock,
    addText,
  } = useMemeState();

  const loadImageDimensions = useCallback(
    (src: string, onReady: (width: number, height: number) => void) => {
      const img = new Image();
      img.onload = () => {
        const ratio = img.width / img.height;
        const width = Math.min(img.width, MAX_CANVAS_WIDTH);
        const height = width / ratio;
        onReady(width, height);
      };
      img.src = src;
    },
    [],
  );

  const handleImageSelect = useCallback(
    (file: File) => {
      const tempUrl = URL.createObjectURL(file);
      loadImageDimensions(tempUrl, (width, height) => {
        URL.revokeObjectURL(tempUrl);
        setImage(file);
        setCanvasSize({ width, height });
      });
    },
    [loadImageDimensions, setImage],
  );

  const handleTemplateSelect = useCallback(
    (url: string) => {
      loadImageDimensions(url, (width, height) => {
        setImageFromUrl(url);
        setCanvasSize({ width, height });
      });
    },
    [loadImageDimensions, setImageFromUrl],
  );

  const handleCanvasSize = useCallback((width: number, height: number) => {
    setCanvasSize({ width, height });
  }, []);

  const handlePost = useCallback(async () => {
    const stage = stageRef.current;
    if (!stage) return;

    if (!user) {
      openAuthModal();
      return;
    }

    setPostError(null);
    setIsPosting(true);
    try {
      canvasRef.current?.commitEditor();
      await waitForPaint();
      await postMeme(stage, user.id);
      router.push('/');
    } catch (err) {
      setPostError(getErrorMessage(err));
      console.error('Failed to post meme:', err);
    } finally {
      setIsPosting(false);
    }
  }, [openAuthModal, router, user]);

  return (
    <div className="workspace">
      <TemplateSidebar
        activeImageUrl={imageUrl}
        onTemplateSelect={handleTemplateSelect}
      />

      <main className="canvas-area">
        {postError && <p className="post-error">{postError}</p>}
        <MemeCanvas
          ref={canvasRef}
          imageUrl={imageUrl}
          textBlocks={textBlocks}
          selectedId={selectedId}
          onSelectBlock={selectBlock}
          onUpdateBlock={updateBlock}
          onDeleteSelected={deleteSelected}
          onDeleteBlock={deleteBlock}
          stageRef={stageRef}
          onCanvasSize={handleCanvasSize}
        />
      </main>

      <BottomToolbar
        stageRef={stageRef}
        hasImage={!!imageUrl}
        hasSelection={!!selectedId}
        isPosting={isPosting}
        onAddText={() => addText(canvasSize.width, canvasSize.height)}
        onDeleteText={deleteSelected}
        onImageSelect={handleImageSelect}
        onPost={handlePost}
      />
    </div>
  );
}
