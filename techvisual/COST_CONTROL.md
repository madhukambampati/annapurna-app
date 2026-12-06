# Cost control

Serve static assets and run simulations on the learner's device. Route-based
chunks keep lesson logic out of initial navigation. The current package has no
production server runtime or paid inference requirement.

Cloudflare Pages Free currently documents 500 builds per month, one concurrent
build, 20-minute timeout, 20,000 files per site, 25 MiB per asset and 30-day
deployment retention with exceptions for the newest 100 and current production.
Keep release artifacts below limits. [Pages limits](https://developers.cloudflare.com/pages/platform/limits/)

GitHub documents standard hosted runners as free for public repositories.
The latest published GitHub Free allowances for eligible private usage include
$12 monthly compute, 500 MB artifact storage shared with Packages, and 10 GB
cache per repository. Verify the actual account plan and spending limits before
expanding CI. [Actions billing](https://docs.github.com/en/billing/concepts/product-billing/github-actions)
