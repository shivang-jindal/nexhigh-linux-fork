# NexHigh Normal Edition — User Guide

## What this edition is
NexHigh Normal is an Alpine Linux 3.22.7 x86-64 live USB with the NexHigh browser desktop layered on top. The browser desktop is an app environment; it is not the same thing as native Linux programs. The image currently targets x86-64. Hardware compatibility, Secure Boot, Wi-Fi adapters, persistence across reboots, and physical USB boot must be checked on the target device.

## First steps
1. Boot the USB and sign in using the credentials displayed by the image’s boot/login screen. Change any default credentials before exposing the device to a network.
2. Open the Start menu or search for an app by name. Use Terminal for the NexHigh shell and Settings for appearance, accounts, and profile storage.
3. Use the desktop in offline mode for built-in apps and games. Network-backed features show errors when offline; they do not silently become offline copies.
4. Save important files outside the temporary live session or export a profile. Live-session storage may be lost on reboot.

## Apps, commands, and capability labels
NexHigh includes browser-native utilities, local file-analysis tools, game apps, and a large security-tool name catalogue. A name in the catalogue does not guarantee that a native executable is installed. Some entries are explainers or browser-based approximations. Host tools require a separately launched Host Bridge, a valid token, explicit approval, and a command permitted by its policy.

Only test systems you own or have clear written permission to assess. The normal edition’s bridge limits active discovery to a configured IPv4 scope and blocks arbitrary shells and exploit commands. Read the scope before allowing any probe.

## AI and privacy
The assistant works in local rules mode without a model. Optional WebGPU Qwen2.5 0.5B, 1.5B, and 3B choices download weights after confirmation. They are not preloaded into the ISO; expect roughly 1–3 GB of device memory plus storage, and availability depends on WebGPU support. Inference is local once loaded. The Nexus companion uses its own browser cache and may need a separate download.

Skills: General, Explain, Summarize, Study Coach, and Code Helper. They shape prompts only. They do not grant access to files, run commands, or guarantee correct answers. Review generated content.

## Games and downloads
Nine lightweight games run offline inside NexHigh. The Game Library imports browser-compatible HTML/JS files into the current browser profile after confirmation. The Game Store can install supported Alpine Linux packages when networking and the live bridge are available; packages consume temporary live-session storage unless saved to persistent media. Native Windows installers and arbitrary executables are not run by the browser desktop.

## Nexus Browser and Windows bridge
The staged Nexus bundle is Windows x64. NexHigh on Windows can launch it through the user-started, token-protected Host Bridge after verifying its local integrity manifest. The Alpine live image does not contain a compatible Linux Nexus runtime, so Nexus cannot launch as a native app inside that image. The NexHigh companion page can be opened in an available browser.

## Troubleshooting
- No model option: check that the browser exposes WebGPU and has enough GPU memory; try the Quick 0.5B option.
- Bridge unavailable: run the provided bridge launcher yourself, read the printed address/token, and connect only to loopback.
- No network: inspect the real OS network interface; NexHigh’s browser status indicator cannot turn radios on or configure Wi-Fi.
- Lost settings after reboot: use Settings → Storage & Ejection to export the profile before shutdown.
- App listed but does not run: check its capability tier, host bridge status, and the documented platform requirement.

## Safety and support
Do not put passwords, private student data, or confidential files into model prompts or classroom messages unless you have permission and understand where data is stored. Report reproducible problems with edition/profile name, device architecture, steps, expected result, actual result, and relevant logs with personal data removed.
