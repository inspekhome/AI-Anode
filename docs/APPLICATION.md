# AI anode

**Version 0.1.12** — an independent Windows application based on HomeKanban 0.18.97, with an experimental AI Annotate workflow. This project is separate from the original HomeKanban source, installation, reports and settings.

Version 0.1.12 saves individual Notes in a durable SQLite journal. Editing a narrative usually sends just the note fields to the local service. Unchanged photos remain in place, including their original images and edit history. See the [backup and recovery guide](USER-GUIDE.md#12-backups-upgrades-and-storage).

## Open the application

Build or extract the complete **AI-anode-Windows-v0.1.12** package and open **AI anode.exe**. Keep its app and runtime folders together. The interface opens at http://127.0.0.1:38474 in a separate browser profile. Use **Exit AI anode** to save and stop the service; **Start-with-console.cmd** shows startup errors.

The package includes Node.js 24.19.0. Windows .NET Framework 4.x and an installed Edge or Chrome are required. The app is unsigned; a clean-machine installation matrix remains pending.

Version 0.1.11 adds **× Remove section** to System Checks. You can remove a whole section from the current report and undo the removal while editing that report. Linked notes and photos stay in **Other observations**. **NI** accepts a blank **Limitation**. The completeness check still flags components with no selected status.

Version 0.1.10 compares all photos from each Note together. It matches repeated views and different issues by image content, never by narrative or photo order. Existing save and recovery protections remain in place. **Back up data** remains available across workspace pages, including after a save failure. Failed Note saves keep the editor and draft open for retry. Restoring a backup locks editing until the transaction finishes and ignores older image imports. Existing damaged databases stop startup without being replaced, and automatic recovery snapshots are published only after a complete write.

## AI Annotate

The report toolbar has an **AI annotate report** icon directly below **Summary**. It processes each unprocessed Note using only that Note's narrative and photos. Completed Notes are skipped. A rotating ring replaces the icon during processing and saving. Completed results save together automatically, without an extra confirmation or save button. Uncertain locations receive no arrow. If processing stops partway through, fully processed Notes are saved and the incomplete Note stays unchanged.

On each report photo, **Undo** appears to the left of **Edit photo**. Opening the editor hides this outside Undo and retains the toolbar Undo. Undo affects that photo only. AI marks remain editable after automatic saving. A failed save retains the results for **Retry save**, without sending the photos to AI again.

In New Note or Edit Note, add inspection photographs and describe the observed concern. Clicking **AI Annotate** directly starts one joint request containing the current note and all its photos, using the unchanged configured provider/model, without opening another confirmation window. The note panel shows the sending scope, provider/model and API fee notice beside the controls. After the complete Note response succeeds, suggested arrows appear on the photos in the note draft with a reason for each photo. Review, move or resize the marks, then save with **Add note / Update note**. Original photo data and editable marks are retained through saving and reopening, and accepted annotations appear in report exports.

A Note may contain repeated views of one issue or photos of several issues in any order. Visible defects require visible, confidently located evidence in each photo. When the inspector affirmatively reports a functional problem (such as a loose toilet or non-operating fan), AI may point to the clearly identified equipment as a component reference, without inventing a hidden fault location or claiming the photo proves the behavior. Uncertain component identity stays unlocated. Results are matched by photo ID; missing, duplicate, foreign or invalid results leave the current Note unchanged.

A joint Note supports up to 30 photos within 32 MiB of encoded image data and a 34 MiB request. Oversized Notes are rejected before sending, without silently downscaling or splitting photos into isolated requests. One request may take up to three minutes, can be cancelled, and is never automatically retried. The existing photo import size and model settings are unchanged.

Each Note allows one completed AI Annotate run until you clear its AI results. The completed state is stored with the Note and remains locked when a saved Note is reopened. A successful response with no safely located target still counts as completed; uncertain locations receive no arrow. A failed or cancelled batch applies no partial arrows and does not mark the Note completed.

The outside and editor **Undo** buttons share the same photo history for manual marks and AI arrows. The latest 50 edit steps are saved with the photo and survive Save photo, Update note and reopening the app. Undo reverses the newest step first; an AI annotation group is one step. For older editable photos without history, Undo removes the last remaining mark (or its AI group). Original image evidence stays intact. There is no separate Original button or reset confirmation. The square **Clear AI arrows** button beside **AI Annotate** removes AI arrows from the Note and its undo history, then enables another AI run. Save the Note to retain either change.

Report AI uses the toolbar's progress ring, with no normal floating panel. Progress is available in the button tooltip and to screen readers. If a Note has already been processed, clicking the report AI button briefly explains how to clear its previous pass; it does not send another paid request. An error panel appears only when attention is needed.

While a request is running, the same square becomes **Cancel AI annotation**. Older AI-marked photos saved before version 0.1.1 may lack separate AI tags. For those photos, clearing asks for confirmation before restoring the retained original image; that legacy reset can also remove manual marks on the affected photos. Cancel that confirmation to keep them unchanged.

Configure your own HTTPS OpenAI-compatible Chat Completions endpoint, vision-capable model and API key in **AI & settings**. AI Annotate, AI Revise and Voice Input require internet access and may incur provider fees. Keys are encrypted with Windows DPAPI and are excluded from workspace backups. No live-provider accuracy or billing acceptance is implied by local tests.

## Independent storage

| Setting | AI anode |
| --- | --- |
| Data directory | %LOCALAPPDATA%\AIanode |
| Database | ai-anode.sqlite |
| Default port | 38474 |
| Browser profile | browser-profile inside the AI anode data directory |
| Optional workspace pin | %USERPROFILE%\.ai-anode-workspace.json |
| Environment variables | AI_ANODE_DATA, AI_ANODE_PORT, AI_ANODE_BROWSER |

A new AI anode workspace starts with a blank profile and no reports. It never automatically imports or migrates HomeKanban or SoloInspect data. Original data variables and workspace pins do not select the AI anode workspace. Attempts to select a known original data directory or a directory containing an original database are rejected. AI anode authentication uses its own cookie and header.

To intentionally copy work into AI anode, export a JSON backup from HomeKanban and restore that backup inside AI anode. Restore replaces only the selected AI anode workspace. API and hosting settings are not copied. Keep the original backup unchanged. Workspace save/restore remains limited to 100 MiB, including photos. Only newly managed automatic snapshots rotate. Manual exports, pre-restore snapshots and older backups are retained.

Personal templates and Fast notes copied into a local workspace at the user's request remain local workspace data. They are not added to packaged defaults or public source. Upgrading the application retains existing local reports and libraries.

An AI anode workspace pin must use format ai-anode-workspace-location and an absolute dataDirectory containing an existing readable ai-anode.sqlite. Missing pinned data stops startup instead of creating an empty replacement.

## Development

Run commands from this project root using Node 24. The local runtime is intentionally ignored by source control:

~~~powershell
New-Item -ItemType Directory -Force work | Out-Null
.\runtime\node.exe --test tests/*.test.js
powershell -NoProfile -File scripts/build.ps1 -Version 0.1.12
.\runtime\node.exe scripts/smoke-package.js dist/AI-anode-Windows-v0.1.12 0.1.12
~~~

Tests requiring jsdom use dependencies under scripts/editor. If absent, install them with npm ci --prefix scripts/editor --ignore-scripts using Node 24. For packaging, AI_ANODE_NODE can select another Node 24.19.0 executable. Build and source-export scripts only write new folders inside this project's dist directory and refuse existing outputs.

See [User Guide](USER-GUIDE.md), [Packaging](PUBLISHING.md), [LICENSE](../LICENSE), and [Third-party notices](../THIRD_PARTY_NOTICES.md). No release is published and no original desktop shortcut or installation is updated by the build process.
