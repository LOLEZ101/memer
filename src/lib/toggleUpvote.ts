import { id } from '@instantdb/react';
import { db } from './db';

export async function toggleUpvote(
  memeId: string,
  userId: string,
  existingUpvoteId: string | undefined,
): Promise<void> {
  if (existingUpvoteId) {
    await db.transact(db.tx.upvotes[existingUpvoteId].delete());
    return;
  }

  await db.transact(
    db.tx.upvotes[id()]
      .update({ createdAt: new Date() })
      .link({ meme: memeId, user: userId }),
  );
}
