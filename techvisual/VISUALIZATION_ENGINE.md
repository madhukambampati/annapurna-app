# Visualization engine

Use the existing pure timeline state machine, step frame resolver, layout
and geometry helpers in `src/engine/`. React renders SVG with mobile layouts,
motion preferences, state labels and a textual step caption. Narration uses
on-device system voices when available.

Existing controls cover play, pause, previous, next, restart and narrated playback. Add playback-speed selection, zoom, pan and full-screen with keyboard alternatives before
considering optional 3D. Keep the technical state shared with the 2D model.

A shared native settings disclosure now provides playback speed, bounded
zoom, keyboard-operable pan buttons and full screen on supporting browsers.
The step state and textual caption remain linked while changing the view.
Narration retains its own step timing. A 3D layer remains pending.
