'use client';

import { useEffect, useMemo, useState } from 'react';
import { db } from '@/lib/db';
import { useAuthModal } from '@/hooks/useAuthModal';
import { toggleUpvote } from '@/lib/toggleUpvote';
import { MemeCard, type MemeCardData } from '@/components/MemeCard';
import { MemeLightbox } from '@/components/MemeLightbox';

const LOAD_TIMEOUT_MS = 12000;

export function MemeFeed() {
  const {
    data: memeData,
    isLoading: memesLoading,
    error: memesError,
  } = db.useQuery({
    memes: {
      $: { order: { serverCreatedAt: 'desc' } },
      image: {},
      upvotes: {
        user: {},
      },
    },
  });

  const {
    data: fileData,
    isLoading: filesLoading,
    error: filesError,
  } = db.useQuery({
    $files: {
      $: { order: { serverCreatedAt: 'desc' } },
    },
  });

  const { user } = db.useAuth();
  const { openAuthModal } = useAuthModal();
  const [timedOut, setTimedOut] = useState(false);
  const [expandedMeme, setExpandedMeme] = useState<MemeCardData | null>(null);

  const isLoading = memesLoading || filesLoading;
  const error = memesError ?? filesError;

  useEffect(() => {
    if (!isLoading) {
      setTimedOut(false);
      return;
    }

    const timer = window.setTimeout(() => setTimedOut(true), LOAD_TIMEOUT_MS);
    return () => window.clearTimeout(timer);
  }, [isLoading]);

  const memes = useMemo(() => {
    const fromMemes = [...(memeData?.memes ?? [])].sort(
      (a, b) => b.upvotes.length - a.upvotes.length,
    ) as MemeCardData[];

    if (fromMemes.length > 0) {
      return fromMemes;
    }

    const memeFiles = (fileData?.$files ?? []).filter((file) =>
      file.path.startsWith('memes/'),
    );

    return memeFiles.map((file) => ({
      id: file.id,
      image: { url: file.url },
      upvotes: [],
    }));
  }, [memeData?.memes, fileData?.$files]);

  const usingFileFallback =
    (memeData?.memes?.length ?? 0) === 0 && memes.length > 0;

  if (isLoading && !timedOut) {
    return <p className="feed-status">Loading memes…</p>;
  }

  if (timedOut && isLoading) {
    return (
      <div className="feed-empty">
        <p>Feed is taking too long to connect.</p>
        <p className="feed-empty-sub">
          Run <code>npx instant-cli login</code> then <code>npx instant-cli push</code>
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <p className="feed-status feed-status--error">
        Could not load feed: {error.message}
      </p>
    );
  }

  if (memes.length === 0) {
    return (
      <div className="feed-empty">
        <p>No memes yet.</p>
        <p className="feed-empty-sub">Create one, sign in, and press Post.</p>
        <div className="feed-setup">
          <p className="feed-setup-title">First time setup</p>
          <p className="feed-empty-sub">
            InstantDB schema and permissions must be pushed once before the feed can load posts.
          </p>
          <ol className="feed-setup-steps">
            <li>
              <code>npx instant-cli login</code>
            </li>
            <li>
              <code>npm run db:push</code>
            </li>
          </ol>
          <p className="feed-empty-sub">
            Enable Magic Code auth in your{' '}
            <a
              href="https://instantdb.com/dash"
              target="_blank"
              rel="noopener noreferrer"
              className="feed-setup-link"
            >
              InstantDB dashboard
            </a>
            .
          </p>
        </div>
      </div>
    );
  }

  const handleUpvote = async (meme: MemeCardData) => {
    if (!user) {
      openAuthModal();
      return;
    }

    const existing = meme.upvotes.find((v) => v.user?.id === user.id);
    await toggleUpvote(meme.id, user.id, existing?.id);
  };

  return (
    <>
      <div className="meme-feed">
        {memes.map((meme) => (
          <MemeCard
            key={meme.id}
            meme={meme}
            currentUserId={user?.id}
            upvoteDisabled={usingFileFallback}
            onUpvote={() => handleUpvote(meme)}
            onImageClick={
              meme.image?.url ? () => setExpandedMeme(meme) : undefined
            }
          />
        ))}
      </div>

      {expandedMeme?.image?.url && (
        <MemeLightbox
          imageUrl={expandedMeme.image.url}
          onClose={() => setExpandedMeme(null)}
        />
      )}
    </>
  );
}
