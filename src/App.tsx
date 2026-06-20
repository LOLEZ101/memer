import { useCallback, useRef, useState } from 'react';
import type Konva from 'konva';
import { DownloadButton } from './components/DownloadButton';
import { ImageUpload } from './components/ImageUpload';
import { MemeCanvas } from './components/MemeCanvas';
import { TextControls } from './components/TextControls';
import { useMemeState } from './hooks/useMemeState';
import { MAX_CANVAS_WIDTH } from './types';

function App() {
  const stageRef = useRef<Konva.Stage | null>(null);
  const [canvasSize, setCanvasSize] = useState({ width: MAX_CANVAS_WIDTH, height: 400 });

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

  return (
    <div className="app">
      <header className="header">
        <span className="header-badge">Make it viral</span>
        <h1><span>Meme</span> Generator</h1>
        <p>Upload an image, add as much text as you want, drag it anywhere, scale and rotate it, then download.</p>
      </header>

      <main className="main">
        <aside className="sidebar">
          <div className="sidebar-section">
            <ImageUpload
              onImageSelect={handleImageSelect}
              onTemplateSelect={handleTemplateSelect}
              hasImage={!!imageUrl}
              activeImageUrl={imageUrl}
            />
          </div>

          <div className="sidebar-section">
            <TextControls
              hasImage={!!imageUrl}
              hasSelection={!!selectedId}
              onAddText={() => addText(canvasSize.width, canvasSize.height)}
              onDeleteText={deleteSelected}
            />
          </div>

          <div className="sidebar-section">
            <DownloadButton stageRef={stageRef} disabled={!imageUrl} />
          </div>
        </aside>

        <section className="preview">
          <MemeCanvas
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
        </section>
      </main>
    </div>
  );
}

export default App;
