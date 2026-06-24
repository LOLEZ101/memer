'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { TextBlock } from '@/types';
import { DEFAULT_FONT_SIZE, DEFAULT_TEXT_COLOR } from '@/types';

function createId(): string {
  return `text-${crypto.randomUUID()}`;
}

export function useMemeState() {
  const [imageUrl, setImageUrlState] = useState<string | null>(null);
  const [textBlocks, setTextBlocks] = useState<TextBlock[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const imageUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (imageUrlRef.current?.startsWith('blob:')) {
        URL.revokeObjectURL(imageUrlRef.current);
      }
    };
  }, []);

  const setImage = useCallback((file: File) => {
    if (imageUrlRef.current?.startsWith('blob:')) {
      URL.revokeObjectURL(imageUrlRef.current);
    }
    const url = URL.createObjectURL(file);
    imageUrlRef.current = url;
    setImageUrlState(url);
    setTextBlocks([]);
    setSelectedId(null);
  }, []);

  const setImageFromUrl = useCallback((url: string) => {
    if (imageUrlRef.current?.startsWith('blob:')) {
      URL.revokeObjectURL(imageUrlRef.current);
    }
    imageUrlRef.current = null;
    setImageUrlState(url);
    setTextBlocks([]);
    setSelectedId(null);
  }, []);

  const updateBlock = useCallback((id: string, updates: Partial<Omit<TextBlock, 'id'>>) => {
    setTextBlocks((blocks) =>
      blocks.map((block) => (block.id === id ? { ...block, ...updates } : block)),
    );
  }, []);

  const deleteBlock = useCallback((id: string) => {
    setTextBlocks((blocks) => blocks.filter((block) => block.id !== id));
    setSelectedId((current) => (current === id ? null : current));
  }, []);

  const deleteSelected = useCallback(() => {
    if (!selectedId) return;
    setTextBlocks((blocks) => blocks.filter((block) => block.id !== selectedId));
    setSelectedId(null);
  }, [selectedId]);

  const addText = useCallback((canvasWidth: number, canvasHeight: number) => {
    const id = createId();
    const newBlock: TextBlock = {
      id,
      content: 'Text',
      x: canvasWidth / 2,
      y: canvasHeight / 2,
      fontSize: DEFAULT_FONT_SIZE,
      color: DEFAULT_TEXT_COLOR,
      rotation: 0,
    };
    setTextBlocks((blocks) => [...blocks, newBlock]);
    setSelectedId(id);
  }, []);

  return {
    imageUrl,
    textBlocks,
    selectedId,
    setImage,
    setImageFromUrl,
    updateBlock,
    deleteSelected,
    deleteBlock,
    selectBlock: setSelectedId,
    addText,
  };
}
