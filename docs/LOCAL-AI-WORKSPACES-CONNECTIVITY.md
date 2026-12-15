# Local AI, Local Workspaces, Connectivity

Three additions in this fork. **Everything new is offline-first, explicit, local-only unless you explicitly connect/share.** No telemetry, no hidden dispatch, no automatic email/SMS/calls, no cloud sync.

## Local AI Lab — real inbuilt local models

App: `localai`; core: `app/js/local-ai-core.js`.

These are real **machine-learning models**, not an LLM simulator, not cloud AI, not fabricated output. Training uses only data you type or import into the local app. Inference runs in JavaScript on your device. Models can be saved in your browser profile or exported manually; nothing is downloaded or sent.

Included + operable:
- **Multinomial Naive Bayes text classifier** — train `label | text`, predict probabilities. Synthetic examples included. Model export + local save/load + reset.
- **TF-IDF + kNN retrieval** — train `id | text`, query by lexical cosine similarity, k. This is local retrieval; it is not a generated-answer LLM. Honestly named.
- **k-Nearest Neighbors numeric classifier** — CSV `x1,x2,label`, predict + nearest neighbors + votes. Weighted votes.
- **Binary logistic regression** — CSV `x1,x2,0|1`, real gradient descent, loss history + accuracy + probability + class. Local numeric learning.
- **Markov-chain word model** — train local text, choose order + seed + length, generate. Statistical local text; **not an LLM**; output reflects learned token transitions, not truth or reasoning.

### Existing optional LLM
Separate **Live Assistant** has real opt-in **WebLLM Qwen2.5-0.5B** support. It needs browser **WebGPU**, secure context, free ~300 MB cache, and explicit permission. Model/library downloads happen only when you choose `Enable AI model`. Inference then runs locally; prompts are not sent to an inference server. It is not required for Local AI Lab. After restart it shows **RULES MODE** until you explicitly reload the model.

**Live Assistant integration:** if no WebLLM is loaded, it checks a saved local `tfidf-retrieval` model in Local AI Lab and returns cited local matches when relevant; otherwise it uses honest local rules. This fallback is retrieval, not generated LLM output.

Honest limits: no GPU/WebGPU here; no pretrained LLM weights bundled; no internet model search; no fine-tuning a pretrained LLM; no safety claims about arbitrary generated content; output can be wrong and must not be used as professional advice without verification.

## Local Workspaces — persistent projects in local VFS

App: `localworkspace`; root `/home/nexhigh/workspaces`.

- Create named workspace; `blank`, `student`, `developer`, `education` templates.
- `docs`, `src`, `data`, `snapshots`, `README`, `workspace.json`.
- Persistent **local VFS** (this browser profile); no cloud.
- Recursive **file listing**; protected `snapshots`; **search** file contents + names for ordinary text/code formats.
- **Snapshot** current workspace; list snapshots; **restore** over matching files; optional safe restore path (library `restore(name,id,replace)`); restore confirmation in UI keeps extra files.
- **Duplicate**; **rename**; **delete** with confirmation; **open in Files**.
- **Manual `.nxworkspace` export**; validated **import**; safe relative paths; rejects `..`, absolute paths, protected `snapshots`; collision-safe rename.
- **BroadcastChannel** local cross-tab `created/snapshot/restored/renamed/removed` events + workspace sync. Same origin/profile only.
- Shared **core components**; per-edition configuration remains separate; no duplicated app removal.

Limits: VFS quota can reject writes; snapshots are local copies, not guaranteed backups; no real disk mounting; no physical USB persistence unless you explicitly export to mounted media; no conflict resolution across two browser profiles; no background sync.

## Local Connectivity

App: `localconnect`.

### HTTP / LAN
- Real `fetch` GET/POST to user-entered `http://` / `https://`; local or remote; explicit permission per request.
- Shows status, response headers, first 8 KB; error reporting incl. CORS/offline/blocked.
- **No CORS bypass**; no hidden auth; no auto-retry; no auto-dispatch; no remote control.

### Bluetooth
- **Web Bluetooth** user device picker; secure context + supported browser + permission.
- GATT connect + disconnect; read-only `battery_service` / `battery_level`.
- No arbitrary Bluetooth writes/commands; no hidden scanning; no auto-connect. Device-specific services vary.

### Serial
- **Web Serial** user port picker; choose baud; stream receive; send explicitly entered lines; close.
- Works in supported secure browser contexts with a user-selected USB-serial/modem/embedded port. Requires device drivers + permission.
- No automatic `AT`, modem, SIM, cellular, diagnostic, flashing, erase, or offensive commands. No auto-open.

### Local Broadcast Bus
- Real `BroadcastChannel` messaging across tabs/windows **same origin**; choose channel + message; send/receive. No internet, no persistence, no hidden dispatch.

### Cellular + sharing
- **`tel:` dialer handoff** and **`sms:` composer handoff** when the host device/browser supports it; **Web Share** when exposed.
- User enters number + message. User must confirm call/SMS/share. `sms:` body syntax is device-dependent.
- **No automatic calls/SMS/email/messages; no SIM access; no cellular hardware; no carrier API; no SMS reading; no call logs; no IMEI; no cellular location; no PIN/PUK; no radio control; no roaming; no telephony stack.**
- On desktop Linux boot, cellular generally is **unavailable**; no claim is made.
- No offensive cellular features, interception, tracking, spoofing, jamming, IMSI, SS7, baseband, or credential extraction.

### Other honest connectivity boundaries
- Browser cannot expose arbitrary TCP/UDP raw sockets, listen on LAN ports, discover all LAN devices, access Wi-Fi radios, or bypass firewalls/CORS.
- Real native reconnaissance/scanning remains only through separately approved whitelisted tools on authorized targets (e.g. `nxmap` + `nmap` on booted Linux); it is not silently triggered here.
- Real VPN setup remains `vpnkit`; a web page cannot itself create a tunnel. No cellular VPN claim.
- Real native Linux networking requires booted Alpine + drivers + permissions; physical hardware not verified.

## Privacy + safety
- No covert tracking, telemetry, auto-upload, auto-execution, auto-dispatch, auto-email, auto-SMS, auto-call.
- Connect/share actions require explicit user action; `NX.runRequest` approval used for HTTP + Nexus patterns; Bluetooth/Serial require browser permission pickers.
- Local data remains in your browser profile/VFS unless you explicitly export, share, or send it to a chosen endpoint.
