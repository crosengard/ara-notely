// The shape of a saved item. Mirrors the design's card variants — kind tells the
// UI which card to render in the masonry feed.

export type ItemKind =
  | 'youtube'
  | 'article'
  | 'image'
  | 'voice'
  | 'note'
  | 'product'
  | 'tweet'
  | 'link'
  | 'podcast'
  | 'pdf';

export interface Fact {
  k: string;
  v: string;
}

export interface Todo {
  text: string;
  when?: string;
  done?: boolean;
}

export interface SmartNote {
  title: string;
  kind: ItemKind;
  summary: string;
  highlights: string[];
  facts: Fact[];
  todos: Todo[];
  tags: string[];
}

export interface Item {
  id: string;
  kind: ItemKind;
  title: string;
  // Raw source — URL if it came from a link, transcript if voice, body if note
  sourceUrl?: string;
  rawText?: string;
  // Visual metadata
  image?: string;
  siteName?: string;
  price?: string;
  brand?: string;
  durationSec?: number;
  // The AI-generated structured note. Optional — populated async.
  smart?: SmartNote;
  // User input from "what mattered most?"
  mattered?: string[];
  userThought?: string;
  // For voice: which "what should I do with this?" action(s) the user picked
  voiceActions?: string[];
  // Top-level tags surfaced on the card; pulled from smart.tags but editable.
  tags: string[];
  // ISO timestamps
  createdAt: string;
  updatedAt: string;
}
