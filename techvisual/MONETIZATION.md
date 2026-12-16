# TechVisual — Monetisation

TechVisual is free for every learner, permanently: no paywalls, credits,
premium tiers or locked content.

## Allowed (after owner approval)

- **Sponsorship**, under the rules shown on `/sponsors` (`src/data/site.ts`):
  clearly labelled; never locks or unlocks content; no learner data (there is
  none); no third-party scripts or pixels; no influence on technical content
  or comparisons.
- **Links to the owner's related products** (for example AppDoctor or
  CareerKit) only after their URLs are verified as live and owned by the
  owner, shown as clearly labelled optional links.
- **Donations** (for example GitHub Sponsors), if the owner sets one up.

## Not allowed

- Adverts, ad networks or tracking pixels.
- Selling or sharing data.
- Paid AI features or usage-based charges.
- Invented sponsors, partners, testimonials or logos. `SPONSORS` is empty
  until a real, confirmed sponsor exists.

## Current state

The English and Telugu homepages offer optional support below the learning
catalogue. The existing Sponsors navigation opens `/sponsors`. Anyone can
copy the sample enquiry, edit it and contact the owner themselves.

The destinations in `src/data/support.ts` match the owner's published
[AppDoctor support page](https://appdoctor.pages.dev/support/).
Buy Me a Coffee handles voluntary tips at `https://buymeacoffee.com/madhubabu`.
Sponsorship enquiries go to the public profile `https://x.com/madhubabuKM`.
Neither action activates a sponsorship. The site sends no messages or payment
requests, embeds no widget and appends no learner or referral parameters.
Review ownership before changing either destination.

There are no active sponsors. Only after explicit owner approval, add the
agreed name, verified HTTPS destination and factual description to
`SPONSORS` in `src/data/site.ts` and adjust the empty-state tests.
