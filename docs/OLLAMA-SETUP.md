# Real local Ollama for Live Assistant

**App:** Live Assistant  
**Provider:** real local **Ollama** (not simulated).  
**Default:** `http://127.0.0.1:11434`, model `llama3.2`.  
**Cloud?** No. Requests go only to the Ollama URL you configure. No prompts are sent to a cloud inference provider.  
**Downloads?** Only **Connect Ollama** checks an already pulled model; only **Pull model** explicitly requests `POST /api/pull`. No automatic pull at page load.

## Requirements

1. Install Ollama separately from **https://ollama.com** or your trusted OS package. No model or Ollama binary is bundled in this fork.
2. Pull a model **only if you choose**, e.g. `ollama pull llama3.2`. Needs internet or your own model mirror + disk + RAM + CPU/GPU + model license acceptance.
3. Start Ollama: `ollama serve`.
4. Connect Live Assistant → **Connect Ollama**; type model name e.g. `llama3.2`, `mistral`, `qwen2.5`, `gemma3`, or your local custom model. It must already be pulled unless you choose **Pull model**.
5. Connect web origin in **CORS**:
   - Dev preview: `OLLAMA_ORIGINS=http://localhost:3210 ollama serve`
   - Include `http://127.0.0.1:3210` if used.
   - Booted NexHigh live origin: find `location.origin` in **Cloud Identity → Run diagnostics**; set `OLLAMA_ORIGINS=<that origin>`.
   - Separate host Ollama server: set `cfg.ollamaUrl` in app storage `nxh.assistant.v1`, or use your own secure local proxy. Do **not** expose Ollama to the internet without authentication + TLS + access control.
6. In-app controls:
   - **Connect Ollama**
   - **Pull model** (explicit)
   - **Refresh models**
   - **Disconnect Ollama**
   - **Clear chat memory**
   - **Disconnect Ollama** + separate WebLLM controls.

   The same controls are available in **Settings → AI & Ollama** (server URL, model,
   connect, refresh, pull, disconnect, clear memory) and open Live Assistant for the chat UI.

## API used

- `GET /api/version`
- `GET /api/tags`
- `POST /api/chat` `{model,messages,stream:false}`
- `POST /api/pull` `{name,stream:true}` streaming NDJSON progress
- `POST /api/generate` `{model,prompt:"",keep_alive:0}` to unload

## What works

- Real local chat, conversation history (in-session, last messages).
- Session-only local conversation; no cloud sync unless separately Drive Sync'd.
- Local **TF-IDF retrieval** context from Local AI Lab saved `tfidf-retrieval`, if present; retrieval matches are supplied as context, clearly labelled.
- Honest fallback if Ollama is unreachable/model not pulled; no fabricated Ollama answer.
- Existing real inbuilt local ML models in **Local AI Lab** remain separate.

## Model + hardware notes

- Model availability, speed, output quality, RAM/VRAM, disk, CPU/GPU, license, model size, context length depend on your chosen model + hardware.
- Small models are more practical on live USB. Many models need several GB RAM/VRAM + disk.
- Model output can be wrong; verify. No claim that a model follows policy perfectly; NexHigh safety + user review still apply.
- No hidden telemetry. Ollama itself may have its own settings; check your Ollama configuration.

## Booted Alpine live USB

Ollama is **not** installed by this ISO. Options:

- Run Ollama on the same machine in another session/OS, or
- Run Ollama on a separate **authorized local machine** and point `ollamaUrl` to its local address, or
- Install a suitable Ollama package/build yourself in a persistent environment. Check Ollama Alpine/musl + architecture + release requirements; no unverified package is promised.

On live USB, data persistence requires **Drive Sync**, manual profile export, or persistent Ollama storage in a separate environment. Model caches inside live USB may vanish at reboot unless persistent.

## Separate optional WebLLM

Separate **Enable WebLLM model** uses browser WebGPU + `Qwen2.5-0.5B` + explicit CDN download. It is not Ollama and does not make Ollama optional pieces appear. Use Ollama for larger/real local LLMs when supported.
