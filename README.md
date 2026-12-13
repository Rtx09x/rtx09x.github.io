# Rudra Tiwari · rtx09x

Run `python3 -m http.server 4173 --bind 127.0.0.1` from the repository root and open [the local preview](http://127.0.0.1:4173/). This is a static site with no build step.

## Editing the site

- The opening and browser metadata live in `index.html`. The favicon and home-screen icon use the portrait in `assets/profile.jpg`.
- `content.json` holds the biography, projects, research data, awards, essays, photos and contact links. The `model` value on each featured project selects its illustration. The project name determines the link fragment, for example `#fruitfly` or `#openai-parameter-golf`.
- `js/portfolio.js` handles navigation and the flight sequence. `js/chapters.js` renders the sections. `js/work.js`, `js/research.js`, `js/gallery.js` and `js/covers.js` handle the exhibit, paper index, contact sheet and book jackets.
- `js/flight/` contains the 3D scenes. All project illustrations and device displays are original interpretations. The hero has a static fallback. The text and links work without WebGL.
- `js/sound.js` synthesizes the score with Web Audio. `js/project-sound.js` uses the same motion samples as the animations. Sound starts automatically where permitted. When a fresh visit needs a gesture, Take off starts the flight and audio together. Muting applies until the page reloads.
- The active stylesheets are `css/sky.css`, `css/chapters.css`, `css/notebook.css` and `css/sound.css`.

## Research sources

The [RudraNet results](https://matbench.materialsproject.org/Full%20Benchmark%20Data/matbench_v0.1_RudraNet/) and per-task ranks are a snapshot from 13 December 2026. Update the table caption and copy when refreshing ranks. The [steel results](https://github.com/materialsproject/matbench/pull/360) and [three additional tasks](https://github.com/materialsproject/matbench/pull/443) were merged separately. The paper index lists 26 distinct titles from [Open Research](https://github.com/Rtx09x/Open-Research) plus TRIADS and lossless compression.

The FruitFly exhibit replays a motion stimulus recorded from the [Fruitfly Connectome Lab model](https://github.com/Rtx09x/fruitfly/tree/0b84d8ec5d605ca71b508633116c5f9f6d09c99a). The portfolio never requests camera or microphone access. Credit for the underlying connectivity data goes to the [FlyWire Consortium](https://zenodo.org/records/10676866). The simulation uses a simplified neuron model. The avatar illustrates the model’s motor output.

To recreate the trace, run 240 simulation steps with seed 1. Set manual left motion to 1 on steps 20–134 inclusive and right motion to 1 on steps 82–150 inclusive, starting at step 0. Other inputs are zero. Select 32,000 neuron indices without replacement with NumPy default_rng(28). Save every fifth step. The little-endian `assets/spectral/fly.bin` contains three uint32 counts (neurons, frames and active indices), byte XYZ coordinates, float32 speed and turn pairs, active uint16 indices and byte rates by frame. Values use square-root scaling from 0 to 85 spikes per second. The visualization slows playback and normalizes the distance traveled.

## Artwork and libraries

The plane is based on [Rudra’s RC build](https://rtx09x.medium.com/a-piece-of-foam-seven-years-later-6e368ebd5660) with [Piko](https://github.com/Rtx09x/piko) in the cockpit. The sky and cloud are generated backgrounds. The fallback aircraft image is a render of the same model. The six story jackets use original SVG illustrations.

Three.js 0.187.0, RoundedBoxGeometry and RoomEnvironment are bundled in `js/flight/three.min.js`. Third-party licenses for Three.js, Inter Tight, Caveat and IBM Plex Mono are in `assets/spectral`.
