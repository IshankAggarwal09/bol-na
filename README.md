# Bol Na 🎙️

> A voice-first social interaction simulator for socially anxious and neurodivergent Indian youth — practice tough conversations in a completely private, in-browser environment with zero backend and zero API keys.

---

## Getting Started

### Option 1 — Local Dev (hot-reload)

```bash
cd bol-na
npm install
npm run dev
# → Open http://localhost:5173
```

### Option 2 — Docker (production build)

```bash
cd bol-na
docker-compose up
# → Open http://localhost:3001
```

No environment variables are required. The app runs entirely in the browser.

> Note: The app runs on port 3001 via Docker.
> Use Chrome for full voice functionality.

---

## How to Use

- **Pick a scenario** — Tap any scenario card on the home screen (the manager scenario is fully functional; others show "Coming Soon").
- **Hold the mic button to speak** — Press and hold the large circular button at the bottom of the screen while you talk, then release to submit your reply.
- **Review your score** — After 3 turns you'll see your Social Score (0–100), a filler-word chart, and personalised feedback. Hit **Try Again** to restart.

> **Best experience:** Open in Google Chrome on Android or desktop. The Web Speech API (voice recognition) is fully supported there.

---

## Project Structure

```
bol-na/
├── src/
│   ├── components/     # UI components (ScenarioCard, ConversationScreen, …)
│   ├── data/           # Hardcoded scenario state machine
│   ├── hooks/          # useSpeechRecognition, useSpeechSynthesis
│   └── utils/          # scoring.js (filler analysis, patience delta, final score)
├── Dockerfile
├── docker-compose.yml
└── README.md
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 18 + Vite |
| Styling | Tailwind CSS 3 |
| Voice In | Web Speech API (SpeechRecognition) |
| Voice Out | Web Speech API (SpeechSynthesis) |
| Audio Viz | Web Audio API (AudioAnalyser) |
| Hosting | Static — served by `serve` |
| Backend | None |

---

*Made with ❤️ for Indian youth navigating everyday social anxiety.*
