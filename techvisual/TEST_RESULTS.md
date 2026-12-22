# Engineering curriculum test record

Baseline production crawl matched all 895 checks with no retries on 2026-12-22. The isolated baseline unit run uses a linked node_modules. The five tutor worker tests failed there and passed in the repository in a focused rerun. Final build and tests pending.

The baseline isolation issue was Vite denying a linked WASM path outside the isolated root. 3,892 of 3,897 tests passed there and the other five passed from the real app. The original release also has a successful CI run 50575575466. Search, inventory and SEO checks passed 119/119 after updating the route assertions. Fourteen targeted browser checks passed on Chromium desktop and mobile after repairing the observed defects. The reference checker reached 467 original lesson URLs, found no confirmed missing pages and could not verify two GNU links and one man7 link (HTTP 503). Full candidate regression and preview verification follow separately.
