'use client';

import { init } from '@instantdb/react';
import schema from '../instant.schema';

const APP_ID =
  process.env.NEXT_PUBLIC_INSTANT_APP_ID ?? '444145c0-2fba-4a76-bc8c-163484753545';

export const db = init({
  appId: APP_ID,
  schema,
  useDateObjects: true,
});
