/** Match all entered terms against localized public text. */
export function searchMatcher(query: string) {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  return (...fields: readonly string[]) => {
    const content = fields.join(' ').toLowerCase();
    return terms.every((term) => content.includes(term));
  };
}
