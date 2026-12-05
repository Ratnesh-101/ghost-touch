# Acknowledgments and Third-Party Notices

Ghost Touch is MIT-licensed (see `LICENSE`). This file lists the third-party libraries, fonts, services and AI tools the project depends on or was built with. Licences for frontend packages were read from each package's own `package.json` under `frontend/node_modules`. Backend licences are not verified in this repository and point to each project's page.

## Frontend runtime dependencies (`frontend/package.json` > `dependencies`)

| Package | Version (declared / installed) | Licence |
|---|---|---|
| heic-to | 1.6.7 / 1.6.7 | LGPL-3.0 (wraps libheif; loaded only when a HEIC file is picked, unmodified) |
| lz-string | ^1.5.0 / 1.5.0 | MIT |
| pdfjs-dist | ^6.5.438 / 6.5.438 | Apache-2.0 |
| qrcode | ^1.5.4 / 1.5.4 | MIT |
| react | ^19.3.1 / 19.3.1 | MIT |
| react-dom | ^19.3.1 / 19.3.1 | MIT |

## Frontend development dependencies (`frontend/package.json` > `devDependencies`)

| Package | Version (declared / installed) | Licence |
|---|---|---|
| @playwright/test | ^1.65.1 / 1.65.1 | Apache-2.0 |
| @types/react | ^19.3.0 / 19.3.0 | MIT |
| @types/react-dom | ^19.3.0 / 19.3.0 | MIT |
| @vitejs/plugin-react | ^6.3.0 / 6.3.0 | MIT |
| @vitest/coverage-v8 | ^5.1.1 / 5.1.2 | MIT |
| fast-check | ^4.11.0 / 4.11.0 | MIT |
| jsdom | 31.0.1 / 31.0.1 | MIT |
| json-schema-to-typescript | ^16.0.0 / 16.0.0 | MIT |
| typescript | ~7.0.2 / 7.0.2 | Apache-2.0 |
| vite | ^8.3.8 / 8.3.8 | MIT |
| vite-plugin-pwa | ^2.0.0 / 2.0.0 | MIT |
| vitest | ^5.1.1 / 5.1.2 | MIT |

## Backend dependencies

Declared in `backend/pyproject.toml`. Pinned versions are from `backend/requirements.lock`. Licences: see project page (not verified locally; no backend virtualenv is present in the repo).

| Package | Pinned version (requirements.lock) | Licence |
|---|---|---|
| fastapi | 0.162.0 | see project page |
| uvicorn | 0.54.0 | see project page |
| pydantic | 2.14.2 | see project page |
| python-multipart | 0.0.33 | see project page |
| google-genai | 2.34.0 | see project page |
| opencv-python-headless | 5.0.0.93 | see project page |
| numpy | 2.4.6 | see project page |
| httpx | 0.28.1 | see project page |
| pytest, hypothesis, ruff (dev extras) | see requirements.lock | see project page |

## Fonts

- **Atkinson Hyperlegible** (Braille Institute of America, copyright 2020), files `frontend/src/assets/fonts/atkinson-hyperlegible-latin-400-normal.woff2` and `...-700-normal.woff2`. Licensed under the **SIL Open Font License 1.1** (licence text in `frontend/src/assets/fonts/OFL-LICENSE.txt`).

## External services and APIs

- **Google Gemini** (via `google-genai`): primary vision provider (`backend/app/vision/gemini.py`).
- **OpenAI** (`backend/app/vision/openai_provider.py`, default base URL `https://api.openai.com/v1`): second vision provider.
- **Nebius Token Factory** (`backend/app/vision/nebius.py`, base URL `https://api.tokenfactory.nebius.com/v1`): last-resort vision provider, and the text-only model used for Ask answers (`render.yaml`).
- **Render**: backend hosting (`render.yaml`).
- **Vercel**: frontend hosting (`docs/DEPLOY.md`).
- **Browser APIs**: Web Speech (speech synthesis and recognition) and the Vibration API (`navigator.vibrate`), provided by the user's browser.

## AI development tools

- **Kiro** (IDE and CLI): wrote the spec (requirements, design properties, tasks), steering docs, hooks, most of the pure core and most property tests (`README.md`, `docs/BUILD_LOG.md`).
- **Antigravity (`agy`)**: built the redesign, screens, browser drivers and backend vision pipeline, and some hooks (`README.md`, `docs/BUILD_LOG.md`). The Gemini model it used is not recorded in the repository.
- **Claude Code** (Anthropic, Claude models): reviewed diffs, wrote briefs, supervised lanes, ran a Playwright review of its own tests, and kept the build log (`README.md`, `docs/BUILD_LOG.md`). Graph landmarks (after 30 Nov 2026) was built by a Claude Opus agent, stress-tested by Antigravity, and reviewed by Claude Code (`docs/BUILD_LOG.md`).
