/** Programming examples count whole items unless a module has a special input, e.g. a ticket ID. */
export function count(singular: string, plural = singular + 's') {
  return (value: number) => value + ' ' + (value === 1 ? singular : plural);
}
