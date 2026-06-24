import { id } from '@instantdb/react';
import type Konva from 'konva';
import { db } from './db';

function dataUrlToFile(dataUrl: string, filename: string): File {
  const [header, base64] = dataUrl.split(',');
  const mime = header.match(/:(.*?);/)?.[1] ?? 'image/png';
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new File([bytes], filename, { type: mime });
}

function getErrorMessage(err: unknown): string {
  if (err instanceof Error) {
    const message = err.message;
    if (message.includes('has-storage-permission') || message.includes('Permission denied')) {
      return 'Storage permission denied. Run `npm run db:push` in your project folder (you already ran login).';
    }
    return message;
  }
  if (typeof err === 'object' && err !== null && 'body' in err) {
    const body = (err as { body?: { message?: string } }).body;
    if (body?.message) {
      if (body.message.includes('has-storage-permission') || body.message.includes('Permission denied')) {
        return 'Storage permission denied. Run `npm run db:push` in your project folder (you already ran login).';
      }
      return body.message;
    }
  }
  return 'Failed to post meme';
}

export async function postMeme(stage: Konva.Stage, userId: string): Promise<void> {
  const authUser = await db.getAuth();
  if (!authUser) {
    throw new Error('You must be signed in to post');
  }

  const dataUrl = stage.toDataURL({ pixelRatio: 2 });
  const memeId = id();
  const path = `memes/${userId}/${memeId}.png`;
  const file = dataUrlToFile(dataUrl, `${memeId}.png`);

  const { data } = await db.storage.uploadFile(path, file, {
    contentType: 'image/png',
    contentDisposition: 'inline',
  }).catch((err) => {
    throw new Error(getErrorMessage(err));
  });

  if (!data?.id) {
    throw new Error('Image upload failed');
  }

  const fileCheck = await db.queryOnce({
    $files: { $: { where: { path } } },
  });
  if (!fileCheck.data.$files?.length) {
    throw new Error(
      'Image uploaded but the feed cannot read it. Run `npx instant-cli login` then `npm run db:push`.',
    );
  }

  try {
    await db.transact(
      db.tx.memes[memeId]
        .update({ createdAt: new Date() })
        .link({ author: userId, image: data.id }),
    );
  } catch (err) {
    throw new Error(
      `Could not save meme record: ${getErrorMessage(err)}. Run \`npx instant-cli login\` then \`npm run db:push\`.`,
    );
  }

  const memeCheck = await db.queryOnce({
    memes: {
      $: { where: { id: memeId } },
      image: {},
    },
  });
  if (!memeCheck.data.memes?.length) {
    throw new Error(
      'Meme saved but the feed cannot read it. Run `npx instant-cli login` then `npm run db:push`.',
    );
  }
}
