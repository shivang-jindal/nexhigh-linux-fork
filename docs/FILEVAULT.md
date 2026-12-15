# FileVault — real file encryption

A real AES-256-GCM file encryption tool for the virtual filesystem, with a dedicated app (🔐)
and nxsh commands `enc` and `dec`.

## What it does
- Encrypts any VFS file into a `.nxenc` container with **AES-256-GCM** (authenticated encryption).
- Key derived from your passphrase via **PBKDF2-SHA256, 210,000 iterations**, with a fresh random
  16-byte salt and 12-byte IV on every encryption.
- **GCM authentication** detects any tampering — modified ciphertext fails to decrypt.
- Verified live: correct passphrase restores the exact plaintext; wrong passphrase is rejected;
  altering the container is detected as tampering; no plaintext appears in the container.

## Honest limits
- Security depends entirely on passphrase strength — there is **no recovery** if you forget it.
- Files live in the browser's virtual filesystem (localStorage), so they are only as durable as
  that storage. Export important containers elsewhere.
- This protects data at rest in the VFS; it is not full-disk encryption.

## Usage
- App: Arsenal → FileVault — pick a file, enter a passphrase, Encrypt / Decrypt.
- Terminal: `enc <file> <pass> [out]` and `dec <file> <pass> [out]`.
