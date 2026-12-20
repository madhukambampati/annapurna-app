import { useEffect, useState, type RefObject } from 'react';
import { observeVisitors, type VisitorCounts } from './visitors';

export function useVisitorCounts(anchor: RefObject<HTMLDivElement | null>) {
  const [counts, setCounts] = useState<VisitorCounts | null>(null);
  useEffect(() => {
    if (__PRODUCTION_BUILD__ && location.origin === __SITE_URL__ && anchor.current) {
      return observeVisitors(anchor.current, setCounts);
    }
  }, [anchor]);
  return counts;
}
