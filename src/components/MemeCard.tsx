export type MemeCardData = {
  id: string;
  image?: { url?: string };
  upvotes: Array<{ id: string; user?: { id?: string } }>;
};

type MemeCardProps = {
  meme: MemeCardData;
  currentUserId?: string;
  upvoteDisabled?: boolean;
  onUpvote: () => void;
  onImageClick?: () => void;
};

export function MemeCard({
  meme,
  currentUserId,
  upvoteDisabled,
  onUpvote,
  onImageClick,
}: MemeCardProps) {
  const imageUrl = meme.image?.url;
  const upvoteCount = meme.upvotes.length;
  const hasUpvoted = currentUserId
    ? meme.upvotes.some((v) => v.user?.id === currentUserId)
    : false;

  return (
    <article className="meme-card">
      {imageUrl ? (
        <button
          type="button"
          className="meme-card-image-btn"
          onClick={onImageClick}
          aria-label="View fullscreen"
        >
          <img src={imageUrl} alt="Meme" className="meme-card-image" loading="lazy" />
        </button>
      ) : (
        <div className="meme-card-image meme-card-image--placeholder">No image</div>
      )}
      <div className="meme-card-footer">
        <button
          type="button"
          className={`upvote-btn ${hasUpvoted ? 'upvote-btn--active' : ''}`}
          onClick={onUpvote}
          disabled={upvoteDisabled}
          aria-label={hasUpvoted ? 'Remove upvote' : 'Upvote'}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M12 4l-6 10h4v6h4v-6h4L12 4z"
              fill={hasUpvoted ? 'currentColor' : 'none'}
              stroke="currentColor"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </svg>
          <span>{upvoteCount}</span>
        </button>
      </div>
    </article>
  );
}
