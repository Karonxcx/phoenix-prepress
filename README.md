<p align="center">
  <img src="icons/icon_dark.png" alt="Phoenix Prepress 3.0.0" width="220" />
</p>

<h1 align="center">Phoenix Prepress 3.0.0</h1>

<p align="center"><strong>Prepress extension for Adobe Illustrator</strong></p>

<p align="center"><code>Windows · macOS</code> &nbsp;·&nbsp; <code>MIT</code> &nbsp;·&nbsp; <a href="https://github.com/Karonxcx/phoenix-prepress/releases">Releases</a></p>

---

## Interface preview

<p align="center">
  <img src="docs/screenshots/panel-preview.png" alt="Phoenix Prepress panel rendered in a browser without the Illustrator host" width="640" />
</p>

*Browser preview of the panel UI. Illustrator is not connected in this preview.*

Phoenix Prepress is an Adobe Illustrator CEP extension for prepress automation, selective vectorization and multi-artboard export.

## Features
- Document diagnostics: filename, artboard count and color mode.
- Cleanup of hidden layers, locked objects, linked images, isolated points and empty text.
- Selective outlining of text and paths, plus appearance expansion.
- PDF preset selection, custom bleed, crop marks and registration marks.
- Global editable master output and per-artboard PDF/AI export.
- Naming templates, range selection, duplicate protection and optional preservation of the source document.

## Compatibility
- Adobe Illustrator CC 2018 or later (Illustrator 22.0+).
- CEP runtime 9.0+.
- Windows and macOS (Intel and Apple Silicon).

## Installation
Download the Windows installer or macOS ZIP from [GitHub Releases](https://github.com/Karonxcx/phoenix-prepress/releases/latest), run the included installer and restart Illustrator. Open **Window → Extensions (Legacy) → Phoenix Prepress**.

## Build and validation
Build and validate the Windows installer and macOS archive with the platform-specific scripts in `windows/` and `macos/`. Test release packages on their target operating systems before publication.

## Repository layout
- `CSXS/`: CEP extension manifest.
- `jsx/`: Illustrator ExtendScript host integration (ES3-compatible).
- `macos/`, `windows/`: platform installers.
- `icons/`: panel icons.


## Developer

**Karonxcx** — [GitHub profile](https://github.com/Karonxcx).


## Languages

The extension uses the CEP `All` locale setting. Project documentation, repository presentation and release notes are maintained in English; this does not remove or restrict multilingual text handled by Illustrator documents.

## Licensing

The original Phoenix Prepress source is released under the [MIT License](LICENSE). Adobe Illustrator, Adobe CEP and related Adobe trademarks and software are proprietary products of Adobe and are not included in this project's MIT grant. Users must hold their own valid Adobe software licenses.

## Contributing and project guide

See [CONTRIBUTING.md](CONTRIBUTING.md) for reporting issues and submitting changes, and the [project guide](docs/PROJECT_GUIDE.md) for usage and development notes.
