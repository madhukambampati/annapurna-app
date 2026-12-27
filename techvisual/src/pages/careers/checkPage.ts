type Preview = {
  title: string;
  note?: string;
  bold?: 'h1' | 'p';
};
export type PageResult = { error: string } | { preview: Preview; message: string };

/** Read just two text-only elements and one declaration. Never execute learner HTML or CSS. */
export function checkPage(html: string, css: string): PageResult {
  if (html.length > 300 || css.length > 100) return { error: 'Keep this example short. Use a heading, one sentence and one style rule.' };
  const source = html.trim();
  if (!/^<h1>/i.test(source)) return { error: 'Start with <h1> so the browser knows the next words are the main heading.' };
  if (!/<\/h1>/i.test(source)) return { error: 'Close your heading with </h1>. The slash marks the end of its text.' };
  const parts = /^<h1>([^<>]*)<\/h1>\s*(?:<p>([^<>]*)<\/p>)?$/i.exec(source);
  if (!parts) return { error: 'For this exercise, use a single <h1>…</h1> followed by <p>…</p>. Check the closing tags. Only plain text goes between them.' };
  const title = parts[1]!.trim();
  const note = parts[2]?.trim();
  if (!title) return { error: 'Add a name between <h1> and </h1> so readers know which page they opened.' };
  if (!note) return { preview: { title }, message: 'Your heading is visible. Add a short pickup instruction in a paragraph below it.' };
  if (!css.trim()) return { preview: { title, note }, message: 'Both parts are visible. Now make the paragraph bold so the instruction stands out.' };
  const rule = /^(h1|p)\s*\{\s*font-weight\s*:\s*(bold|700|normal)\s*;?\s*\}$/i.exec(css.trim());
  if (!rule) return { error: 'Use p or h1 before the braces. Inside them, separate font-weight from bold with a colon. This practice supports just one rule.' };
  if (rule[2]!.toLowerCase() === 'normal') return { preview: { title, note }, message: 'Normal weight keeps the text unchanged here. Try bold as the value.' };
  if (rule[1]!.toLowerCase() === 'h1') return { preview: { title, note, bold: 'h1' }, message: 'You selected the heading. Look at the paragraph below it. Change the selector from h1 to p to make the instruction bold.' };
  return { preview: { title, note, bold: 'p' }, message: 'Practice complete. The p selector makes the paragraph bold. Its words and its role on the page stay the same.' };
}
