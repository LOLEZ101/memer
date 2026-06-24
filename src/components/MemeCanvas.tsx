'use client';

import { forwardRef, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Image, Layer, Stage, Text, Transformer } from 'react-konva';
import type Konva from 'konva';
import useImage from 'use-image';
import type { TextBlock } from '@/types';
import { MAX_CANVAS_WIDTH, MAX_FONT_SIZE, MIN_FONT_SIZE } from '../types';
import { ACCENT_COLOR } from '../theme';

type MemeCanvasProps = {
  imageUrl: string | null;
  textBlocks: TextBlock[];
  selectedId: string | null;
  onSelectBlock: (id: string | null) => void;
  onUpdateBlock: (id: string, updates: Partial<Omit<TextBlock, 'id'>>) => void;
  onDeleteSelected: () => void;
  onDeleteBlock: (id: string) => void;
  stageRef: React.RefObject<Konva.Stage | null>;
  onCanvasSize: (width: number, height: number) => void;
};

export type MemeCanvasHandle = {
  commitEditor: () => void;
};

type TextEditorState = {
  blockId: string;
  value: string;
  style: {
    left: number;
    top: number;
    width: number;
    minHeight: number;
    fontSize: number;
    color: string;
    strokeWidth: number;
    rotation: number;
  };
};

function clampFontSize(size: number): number {
  return Math.max(MIN_FONT_SIZE, Math.min(MAX_FONT_SIZE, Math.round(size)));
}

function DraggableText({
  block,
  isSelected,
  isEditing,
  onSelect,
  onUpdateBlock,
  onRequestEdit,
}: {
  block: TextBlock;
  isSelected: boolean;
  isEditing: boolean;
  onSelect: () => void;
  onUpdateBlock: (updates: Partial<Omit<TextBlock, 'id'>>) => void;
  onRequestEdit: () => void;
}) {
  const textRef = useRef<Konva.Text>(null);

  useLayoutEffect(() => {
    const node = textRef.current;
    if (!node) return;

    node.offsetX(node.width() / 2);
    node.offsetY(node.height() / 2);
  }, [block.content, block.fontSize, block.rotation]);

  return (
    <Text
      id={`text-${block.id}`}
      ref={textRef}
      text={block.content}
      x={block.x}
      y={block.y}
      rotation={block.rotation}
      fontSize={block.fontSize}
      fill={block.color}
      stroke="black"
      strokeWidth={Math.max(2, block.fontSize / 12)}
      fontFamily="Impact, Arial Black, sans-serif"
      fontStyle="bold"
      align="center"
      lineHeight={1.1}
      visible={!isEditing}
      listening={!isEditing}
      draggable={!isEditing}
      shadowColor={isSelected && !isEditing ? ACCENT_COLOR : undefined}
      shadowBlur={isSelected && !isEditing ? 8 : 0}
      shadowOpacity={isSelected && !isEditing ? 1 : 0}
      onClick={onSelect}
      onTap={onSelect}
      onDblClick={(event) => {
        event.cancelBubble = true;
        onRequestEdit();
      }}
      onDblTap={(event) => {
        event.cancelBubble = true;
        onRequestEdit();
      }}
      onDragEnd={(e) => {
        onUpdateBlock({ x: e.target.x(), y: e.target.y() });
      }}
      onTransformEnd={() => {
        const node = textRef.current;
        if (!node) return;

        const scale = Math.max(node.scaleX(), node.scaleY());
        node.scaleX(1);
        node.scaleY(1);

        onUpdateBlock({
          x: node.x(),
          y: node.y(),
          rotation: node.rotation(),
          fontSize: clampFontSize(block.fontSize * scale),
        });
      }}
    />
  );
}

export const MemeCanvas = forwardRef<MemeCanvasHandle, MemeCanvasProps>(function MemeCanvas(
  {
    imageUrl,
    textBlocks,
    selectedId,
    onSelectBlock,
    onUpdateBlock,
    onDeleteSelected,
    onDeleteBlock,
    stageRef,
    onCanvasSize,
  },
  ref,
) {
  const [image] = useImage(imageUrl ?? '', 'anonymous');
  const wrapperRef = useRef<HTMLDivElement>(null);
  const transformerRef = useRef<Konva.Transformer>(null);
  const editorRef = useRef<HTMLTextAreaElement>(null);
  const skipCommitRef = useRef(false);
  const editorOpenedAtRef = useRef(0);
  const editorStateRef = useRef<TextEditorState | null>(null);
  const [editorState, setEditorState] = useState<TextEditorState | null>(null);

  editorStateRef.current = editorState;

  const dimensions = useMemo(() => {
    if (!image) {
      return { width: MAX_CANVAS_WIDTH, height: 400 };
    }
    const ratio = image.width / image.height;
    const width = Math.min(image.width, MAX_CANVAS_WIDTH);
    const height = width / ratio;
    return { width, height };
  }, [image]);

  useEffect(() => {
    onCanvasSize(dimensions.width, dimensions.height);
  }, [dimensions.width, dimensions.height, onCanvasSize]);

  useEffect(() => {
    const transformer = transformerRef.current;
    const stage = stageRef.current;
    if (!transformer || !stage) return;

    const selectedNode = selectedId
      ? stage.findOne(`#text-${selectedId}`)
      : null;

    if (selectedNode && !editorState) {
      transformer.nodes([selectedNode]);
      transformer.getLayer()?.batchDraw();
    } else {
      transformer.nodes([]);
      transformer.getLayer()?.batchDraw();
    }
  }, [selectedId, textBlocks, editorState, stageRef]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (editorState) return;
      if (!selectedId) return;
      if (event.key !== 'Delete' && event.key !== 'Backspace') return;

      event.preventDefault();
      onDeleteSelected();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedId, editorState, onDeleteSelected]);

  useEffect(() => {
    if (!editorState) return;

    const el = editorRef.current;
    if (!el) return;

    el.focus();
    const end = el.value.length;
    el.setSelectionRange(end, end);
  }, [editorState]);

  const syncTextNodeLayout = useCallback((textNode: Konva.Text) => {
    textNode.offsetX(textNode.width() / 2);
    textNode.offsetY(textNode.height() / 2);
    textNode.getLayer()?.batchDraw();
  }, []);

  const closeEditor = useCallback(() => {
    skipCommitRef.current = true;
    setEditorState(null);
  }, []);

  const commitEditor = useCallback(() => {
    if (skipCommitRef.current) {
      skipCommitRef.current = false;
      return;
    }

    const current = editorStateRef.current;
    if (!current) return;

    setEditorState(null);

    const trimmed = current.value.trim();
    if (trimmed) {
      onUpdateBlock(current.blockId, { content: current.value });
    } else {
      onDeleteBlock(current.blockId);
    }
  }, [onUpdateBlock, onDeleteBlock]);

  useImperativeHandle(ref, () => ({ commitEditor }), [commitEditor]);

  const openEditor = useCallback(
    (block: TextBlock) => {
      const stage = stageRef.current;
      if (!stage) return;

      const textNode = stage.findOne(`#text-${block.id}`) as Konva.Text | null;
      if (!textNode) return;

      syncTextNodeLayout(textNode);

      const textWidth = Math.max(textNode.width(), block.fontSize * 2);
      const textHeight = Math.max(textNode.height(), block.fontSize * 1.2);
      const strokeWidth = Math.max(2, block.fontSize / 12);

      onSelectBlock(block.id);
      editorOpenedAtRef.current = Date.now();

      setEditorState({
        blockId: block.id,
        value: block.content,
        style: {
          left: block.x,
          top: block.y,
          width: Math.max(textWidth + 24, 100),
          minHeight: Math.max(textHeight + 12, block.fontSize * 1.3),
          fontSize: block.fontSize,
          color: block.color,
          strokeWidth,
          rotation: block.rotation,
        },
      });
    },
    [stageRef, onSelectBlock, syncTextNodeLayout],
  );

  const handleEditorKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      commitEditor();
    }
    if (event.key === 'Escape') {
      event.preventDefault();
      closeEditor();
    }
  };

  if (!imageUrl) {
    return (
      <div className="canvas-placeholder">
        <div className="canvas-placeholder-icon" aria-hidden="true">🖼</div>
        <p>Pick a template from the left</p>
        <span className="canvas-placeholder-hint">or upload your own image below</span>
      </div>
    );
  }

  return (
    <div
      className="canvas-wrapper"
      ref={wrapperRef}
      style={{ width: dimensions.width, height: dimensions.height }}
    >
      <Stage
        ref={stageRef}
        width={dimensions.width}
        height={dimensions.height}
        className="meme-stage"
        onMouseDown={(e) => {
          if (e.target === e.target.getStage()) {
            onSelectBlock(null);
            closeEditor();
          }
        }}
        onTouchStart={(e) => {
          if (e.target === e.target.getStage()) {
            onSelectBlock(null);
            closeEditor();
          }
        }}
      >
        <Layer>
          <Image image={image} width={dimensions.width} height={dimensions.height} />
          {textBlocks.map((block) => (
            <DraggableText
              key={block.id}
              block={block}
              isSelected={block.id === selectedId}
              isEditing={editorState?.blockId === block.id}
              onSelect={() => onSelectBlock(block.id)}
              onUpdateBlock={(updates) => onUpdateBlock(block.id, updates)}
              onRequestEdit={() => openEditor(block)}
            />
          ))}
          <Transformer
            ref={transformerRef}
            rotateEnabled
            enabledAnchors={[
              'top-left',
              'top-right',
              'bottom-left',
              'bottom-right',
            ]}
            boundBoxFunc={(oldBox, newBox) => {
              if (Math.abs(newBox.width) < 20 || Math.abs(newBox.height) < 20) {
                return oldBox;
              }
              return newBox;
            }}
          />
        </Layer>
      </Stage>

      {editorState && (
        <textarea
          ref={editorRef}
          className="meme-text-editor"
          value={editorState.value}
          rows={1}
          style={{
            left: editorState.style.left,
            top: editorState.style.top,
            width: editorState.style.width,
            minHeight: editorState.style.minHeight,
            fontSize: editorState.style.fontSize,
            color: editorState.style.color,
            WebkitTextStroke: `${editorState.style.strokeWidth}px black`,
            transform: `translate(-50%, -50%) rotate(${editorState.style.rotation}deg)`,
          }}
          onChange={(event) => {
            setEditorState((current) =>
              current ? { ...current, value: event.target.value } : current,
            );
          }}
          onMouseDown={(event) => event.stopPropagation()}
          onBlur={() => {
            if (Date.now() - editorOpenedAtRef.current < 150) return;
            commitEditor();
          }}
          onKeyDown={handleEditorKeyDown}
        />
      )}
    </div>
  );
});
