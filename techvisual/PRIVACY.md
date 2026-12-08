# Privacy

TechVisual uses browser storage for language and narration preferences, lesson
sections and last visits, the selected path and incident and project completion. Project case inputs remain in memory. The
dashboard exports or restores progress locally. Downloads are browser-generated
and imports are read on device, capped at 128 KiB, and validated against a
versioned schema. Browser storage can be cleared and does not sync across
devices. Reset progress deletes both progress records.

Narration uses only voices the browser identifies as on-device. Lesson
simulations do not contact external services.

On a configured production deployment, hosting processes web requests and
Cloudflare Web Analytics collects aggregate traffic and performance data.
The dashboard and simulation inputs do not feed custom analytics. See
[ANALYTICS_SETUP.md](ANALYTICS_SETUP.md) for reporting and verification.

Bookmarks and scenario completion are included in the local progress backup.
Offline learning is opt-in. Its service worker caches a public snapshot of
lessons, activities, application assets and downloadable starters. It never
caches private session state or user input. Offline removal and progress
reset are separate controls.

The release portfolio evidence download contains synthetic fixture results
and the selected release decision. The browser generates it locally. Only
activity completion flags go into learning progress.
