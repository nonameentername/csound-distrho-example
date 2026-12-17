# csound-distrho-example

![csound-distrho-example](./images/csound_distrho_example.png)

Example audio plugin (LV2 & VST3) built with [csound-distrho](https://github.com/nonameentername/csound-distrho) — no C++ compiler required.

## Project Layout

- `default.csd` — Polyphonic Csound synthesizer (`vco2` + `moogladder` filter + `madsr` envelope) driven by MIDI and control channels (`V`, `cutoff`, `resonance`, `release`).
- `distrho_plugin_info.json` — Plugin metadata, audio ports, parameters, and UI window configuration.
- `ui/` — Web UI (`index.html`, `style.css`, `app.js`) wired to `window.csoundDistrho` with parameter sliders and an 88-key keyboard with live MIDI highlighting.
- `Makefile` — Downloads prebuilt `csound-distrho` release templates and assembles LV2 and VST3 bundles.

## Usage

```bash
make lv2
make vst3
make lv2-run
```

By default, the `Makefile` downloads prebuilt templates from `csound-distrho` GitHub Releases (`CSOUND_DISTRHO_VERSION=v0.1.0-beta.1`, `BUILD_TYPE=release`) into `build/templates/`. You can also point to a local checkout:

```bash
make lv2 TEMPLATES_DIR=../csound-distrho BUILD_TYPE=debug
```
