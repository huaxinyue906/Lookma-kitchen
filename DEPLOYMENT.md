# GitHub Pages

This directory is a standalone static site. Publish its root from the `main` branch using GitHub Pages.

The site needs no build step. Keep `src/` and `vendor/` alongside `index.html`. The MediaPipe runtime, WebAssembly and face detector model are included locally. Camera access requires HTTPS or localhost and a browser permission grant. Camera frames are processed in the browser.

Based on Lookama Web Starter and Lookama, distributed under MIT. Retain LICENSE and the MediaPipe license and notices in vendor/mediapipe/.
