import type { InstantRules } from '@instantdb/react';

// Permissive rules for development — push with: npx instant-cli login && npx instant-cli push
const rules = {
  attrs: {
    allow: {
      create: 'true',
    },
  },
  memes: {
    allow: {
      view: 'true',
      create: 'true',
      update: 'true',
      delete: 'true',
    },
  },
  upvotes: {
    allow: {
      view: 'true',
      create: 'true',
      update: 'true',
      delete: 'true',
    },
  },
  $files: {
    allow: {
      view: 'true',
      create: 'true',
      update: 'true',
      delete: 'true',
    },
  },
} satisfies InstantRules;

export default rules;
