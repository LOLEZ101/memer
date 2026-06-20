type TextControlsProps = {
  hasImage: boolean;
  hasSelection: boolean;
  onAddText: () => void;
  onDeleteText: () => void;
};

export function TextControls({
  hasImage,
  hasSelection,
  onAddText,
  onDeleteText,
}: TextControlsProps) {
  return (
    <div className="text-controls">
      <button
        type="button"
        className="btn btn-secondary"
        disabled={!hasImage}
        onClick={onAddText}
      >
        Add text
      </button>

      {hasSelection && (
        <button
          type="button"
          className="btn btn-ghost"
          disabled={!hasImage}
          onClick={onDeleteText}
        >
          Delete selected
        </button>
      )}

      <p className="text-controls-hint">
        Drag text anywhere. Double-click to edit. Use handles to scale and rotate.
      </p>
    </div>
  );
}
