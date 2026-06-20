import type Konva from 'konva';

type DownloadButtonProps = {
  stageRef: React.RefObject<Konva.Stage | null>;
  disabled: boolean;
};

export function DownloadButton({ stageRef, disabled }: DownloadButtonProps) {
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
    <button
      type="button"
      className="btn btn-primary"
      disabled={disabled}
      onClick={handleDownload}
    >
      Download meme
    </button>
  );
}
