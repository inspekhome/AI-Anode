# Packaging AI anode

This is a separate application based on HomeKanban 0.18.97. Build and test only inside this project. Do not overwrite the original source, installed package, desktop shortcut, database, or workspace pin. Personal templates and Fast notes copied into the user's local AI anode workspace are not release defaults; never include that database or its copied content in the source archive or Windows package.

The build script creates a fresh folder and ZIP under this project's dist directory. It copies only application files allowed by scripts/public-files.json, bundles the frontend, includes Node 24.19.0 and its license, and compiles AI anode.exe. It does not install, publish, update shortcuts or copy inspection data.

~~~powershell
powershell -NoProfile -File scripts/build.ps1 -Version 0.1.12
.\runtime\node.exe scripts/smoke-package.js dist/AI-anode-Windows-v0.1.12 0.1.12
powershell -NoProfile -File scripts/prepare-public-source.ps1
~~~

Use AI_ANODE_NODE to select a Node 24.19.0 executable if runtime/node.exe is unavailable. A different Node 24 release requires a matching upstream license via -NodeLicense. Existing output directories and archives are never overwritten. OutputDirectory must stay under this project's dist directory.

The source archive uses the same public-files manifest. Keep newly added AI modules and tests in it. Runtime, node_modules, work, output, exports, personal reports, credentials, databases and backups are excluded. Review archive content and the generated SHA-256 file before any distribution. Packaging does not authorize or perform public release.

Acceptance should cover blank initial data, AI anode-only storage/env/pin behavior, separate cookie/port/browser profile, original workspaces unchanged, reviewed AI annotation apply/cancel/reset, save/reopen, and PDF/web rendering. Synthetic provider tests do not establish real-model localization accuracy; live provider acceptance requires a configured account and explicit photo submission. Windows clean-machine acceptance and code signing remain separate work.

## Verify every installed AI anode update on Windows

1. Back up both AI anode shortcuts under `work/`. Locate the Windows desktop and the pinned taskbar shortcut in `%APPDATA%\Microsoft\Internet Explorer\Quick Launch\User Pinned\TaskBar`. Leave all original HomeKanban shortcuts untouched.
2. Update both AI anode shortcuts together. Set the target to the new release's `AI anode.exe`, the working directory to its folder and the icon to the new executable. Read both shortcuts back and verify these values.
3. Protect any unsaved work. Use **Exit AI anode** to stop the old service safely before testing. An existing service on port 38474 can make a corrected shortcut reopen an old version.
4. Launch from each shortcut with the previous service stopped. Verify the running application version and the new release folder for each launch. If either entry still opens an older version, resolve the mismatch before calling the update complete.
