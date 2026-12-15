# Tools 12 — Voice Reader, Clipboard History, WebSocket Tester, Text Lab

Four more real tools built on genuine browser APIs.

## Voice Reader (Utilities)
Real `SpeechSynthesis` playback using voices exposed by your browser/OS, with rate and pitch
controls. The app states when no voices are exposed rather than faking audio. Speech needs a user
click in most browsers.

## Clipboard History (Utilities)
Real `copy` event capture of selected text into this browser profile, with copy-back and clear.
Nothing is transmitted. Memory Guard caps retained entries; clearing is confirmation-gated.

## WebSocket Tester (Network Lab)
Real `WebSocket` client. You supply the endpoint and approve the connection explicitly — the shim
never opens a socket on its own. The app explains that server origin/CORS rules still apply.

## Text Transform Lab (Utilities)
Real string algorithms: camel/snake/kebab/slug/title case, reverse, line sort/dedupe/trim, word and
character counts. `nxsh: tx <kind> <text>`

## All 7 built-in selftests pass.
