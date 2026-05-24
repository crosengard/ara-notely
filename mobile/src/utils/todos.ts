import type { Item, Todo } from '../types';

const SUGGESTION_PATTERNS = [
  /^search for\b/i,
  /^bookmark\b/i,
  /^save (this|the)\b/i,
  /^compare\b/i,
  /^browse\b/i,
  /^look for\b/i,
  /^find (more|similar)\b/i,
  /^consider\b/i,
  /^open the saved url\b/i,
  /^capture the article\b/i,
  /^add highlights\b/i,
  /^add a short summary\b/i,
];

const PRODUCT_SUGGESTION_TERMS = /\b(similar listings|similar products|across retailers|for reference|more dresses|more options|green shades)\b/i;

export function isActionableTodo(todo: Todo, item?: Item): boolean {
  const text = todo.text.trim();
  if (!text) return false;
  if (SUGGESTION_PATTERNS.some((pattern) => pattern.test(text))) return false;
  if (isProductLike(item) && PRODUCT_SUGGESTION_TERMS.test(text)) return false;
  return true;
}

export function actionableTodos(todos: Todo[] = [], item?: Item): Array<Todo & { originalIndex: number }> {
  return todos
    .map((todo, originalIndex) => ({ ...todo, originalIndex }))
    .filter((todo) => isActionableTodo(todo, item));
}

function isProductLike(item?: Item): boolean {
  return Boolean(item?.price || item?.brand || item?.image || item?.kind === 'product');
}
