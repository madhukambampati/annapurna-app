# Voice narration (disabled)

Voice narration with the browser's Web Speech API was removed from the public
site on 2026-12-07 because the voice quality on most devices did not meet the
product's standard (see DECISIONS.md, D-017).

The code is kept here, isolated and **not imported by the app**, so it can be
restored later. Restoring it is a product decision for the owner, and must not
make any lesson depend on audio: every diagram step must stay understandable
from its written caption alone. A lint test (`src/lib/legacyAudio.test.ts`)
fails if anything outside this folder imports it.

No paid text-to-speech service may be added without owner approval.
