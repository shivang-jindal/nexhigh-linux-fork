# Live Assistant and Cyber 3D wallpaper

## 🦕 Live Assistant
A talking dino that lives in the OS (floating button, bottom right) and has a companion page at
`assistant.html` you can open inside Nexus Browser.

- **Local rules by default** — time, date, mode, tool count, wallpaper/Nexus help, jokes. This is a
  deterministic rule engine, honestly labelled "RULES MODE"; it is not pretending to be an LLM.
- **Voice** via Web Speech API where available; toggle in the app.
- **Optional real AI**: `Qwen2.5-0.5B-Instruct-q4f16_1-MLC` through WebLLM/WebGPU. The model is
  downloaded only after an explicit consent dialog that states the ~300 MB size and WebGPU need.
  Inference is local on your device; prompts are not sent to a server. If WebGPU is missing or the
  CDN fails, the assistant stays in honest rules mode and says why.

## 🌃 Cyber 3D wallpaper
Personalization → wallpaper **Cyber 3D**: an animated perspective grid, a central base rod that
jumps with bass energy, and a live clock above it. Reactivity is real: enable the microphone in the
Personalization panel (explicit permission) and a Web Audio `AnalyserNode` drives the rod. No audio
is recorded, stored or transmitted. The canvas pauses when the tab is hidden.

## Nexus companion
`app/assistant.html` is a black/green chat page that runs the same local rules inside Nexus Browser.
The full AI model remains an OS-level opt-in because it needs WebGPU and a signed runtime context.
