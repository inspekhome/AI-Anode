# AI anode User Guide

Version 0.1.12 · Based on HomeKanban 0.18.97 · Windows x64 · English interface

AI anode is a free, offline-first report-writing workspace for individual home inspectors. One local workspace holds your profile, templates, Fast notes and reports. You do not need an AI anode account or subscription. Optional AI and online publishing require your own services and may cost money.

## 1. Install and open

1. Use the complete AI-anode-Windows-v0.1.12 ZIP built for this independent project.
2. Right-click the Windows ZIP and choose **Extract All**. Choose a permanent folder where you can keep the software.
3. Open **AI anode.exe** inside the extracted folder. Keep the `app` and `runtime` folders beside it. Do not move only the EXE to your desktop; create a shortcut to it instead.
4. The app opens in your browser at `http://127.0.0.1:38474/`. This is a service on your own computer, not a public website.

The launcher requires Windows with .NET Framework 4.x. Node.js is included. Use an installed Microsoft Edge or Google Chrome for the interface and PDF export. This trial release is unsigned; a full clean-machine Windows 10/11 compatibility matrix is still pending.

To reopen an already running workspace, open AI anode.exe again. When finished, select **Exit AI anode**. It saves pending changes and stops the app directly, without a confirmation dialog. If saving fails, the app stays open so you can retry. After a successful exit, menus are removed and the window is closed where the browser permits it. Otherwise, a Safely closed page remains; close that window manually. Closing the browser tab alone does not stop the app. On short desktop windows, the sidebar reserves visible space for Exit AI anode and lets the navigation list scroll separately.

Report Library lists reports by creation time, newest first. Editing, saving, or finalizing an older report does not move it to the top. For reports created in older versions without a creation timestamp, the original report date is retained as a fixed sorting reference. The Date column continues to show the inspection date.

## 2. Set up User info

Open **User info** in the left navigation. Enter your inspector name, business details, license information and contact details. Add your report logo if needed, then save.

Under **System Themes**, select **Blue Gray**, **Indigo**, **Sage**, **Peach**, **Lavender** or **Dark Mode**. Dark Mode uses charcoal backgrounds, soft gray-white text, and blue-gray controls throughout the workspace, including note editors. It replaces Black & Gray; previous selections continue to work. The choice saves immediately and changes the workspace colors. It does not change the report export colors, inspection status colors, annotation colors or saved Fast note formatting.

Every new report captures your current profile. Changing User info does not silently rewrite older reports. In a report, **Update from current profile** replaces that report's inspector details with the current profile when you choose to do so.

The circle at the top right shows your Report logo when available; otherwise it shows the first and last name initials (for example, Alex Morgan → AM). A single-word name uses its first two characters, and a blank name shows HI. Click the circle to open User info. Choose or remove your logo there; the circle updates immediately.

## 3. Prepare Templates

Open **Templates**. New workspaces include **System Template**, based on the creator's Maryland template, with 18 sections, 65 components and 205 color-coded choices. Its Scope & limitations and report notice are included; review them for your own practice and location. Select **Duplicate** to create your own working copy, such as **Everyday Use Template**, then **Edit template**. The bundled template is the maintained starting point for future releases. Existing customized templates are preserved during updates.

- Edit the template name, **Standard of Practice, Scope & limitations** and report notice. Select scope text to apply **Bold**, *Italic*, Underline, or a font size of **10 pt**, **12 pt**, or **14 pt**. **Default** keeps the normal size for the editor or exported report. This field has no text-color controls. **Clear formatting** removes formatting from the selected text.
- Use **Add Section** to add a system. Rename sections and edit their notices.
- Drag the six-square handles beside section rows, or use their up/down arrows, to change inspection order. Templates keep their section numbers.
- Add or remove components. Select **Edit choices & colors** to add choices, change their wording, or remove them. Each choice has a purpose: **Material / description** (green), **Issue / concern** (amber), **Others** (gray), or **Note** (red), in that menu order. Note is a visual category for information you want to record; it does not require text or trigger reminders. Others replaces the former Normal condition label; existing choices retain their category assignments and use the updated colors.
- In **Edit choices & colors**, drag a choice's square-dot handle or use its up/down arrows to change the order. **Alt+Up** and **Alt+Down** also work on a focused handle. The wording and purpose color move together. Choose **Save choices** to apply the order; **Cancel** discards changes in this dialog. New reports inherit the saved choice order; existing reports keep their snapshot.
- Select **Save template**.

Use **Duplicate** to create another version of a template. New reports copy the selected template, including its scope text and formatting. PDF Preview, PDF export and Web Report preserve this formatting. Existing reports retain their original snapshot; later template edits do not change them. In Property details, this field is read-only and preserves the selected template’s text and formatting. Make changes in Templates before creating a new report.

The included checklist is a starting point. Adapt it to the inspection you are actually performing and the applicable requirements; the software does not certify inspection compliance.

## 4. Create a report

Open **Reports**, choose **Create report**, and select a template. The report editor uses one page with Property details, summaries, and System Checks.

Enter the property address, client, inspection date and other details. Review the prefilled scope, notice and inspector profile. Client email and phone are omitted from PDF and web exports unless you select the option to include them.

## 5. Complete System Checks

Use the section directory to move through the report. Each component has four boxes on the right. The same layout is used in PDF Preview, exported PDFs, and standalone Web Reports, for reports made from any template:

| Status | Meaning |
| --- | --- |
| **I** | Inspected |
| **NI** | Not Inspected |
| **NP** | Not Present |
| **D** | Deficient |

Unselected boxes show pale letters. Selected boxes show a white checkmark on a colored background: **I is green**, **NI is orange-yellow**, **NP is gray**, and **D is red**. The active section buttons use the same colors in every theme. Choose one status per component. Use **I** for an inspected item and **D** when a deficiency was observed. Use **NI** when the item was not inspected, or **NP** when it was not present.

The status buttons at the top of a section apply that status to the section's components. Clicking a status already selected across the section clears that status. Review individual exceptions after bulk selection.

The six dots beside a section turn green when every component has an **I**, **NI**, **NP** or **D** status. They turn orange if any status is blank or the section has no components. **Mark finalized** flags missing statuses and other required information, such as the property address. It also identifies empty sections for review. You can keep them or remove them from this report. Summaries and Other observations remain fixed navigation links.

Drag a section's square-dot handle up or down to change the order in this report. Holding near the top or bottom of the directory scrolls it during dragging. You can also focus a handle and press **Alt+Up** or **Alt+Down**. Changes save automatically and apply to this report's editor, PDF Preview, PDF and Web Report. Templates and other reports keep their existing order. All notes, photos, choices and statuses stay linked to their original components.

Choose applicable materials and add notes or limitations. You can select multiple choices. All choices appear in the editor, PDF Preview, PDF and Web Report; only choices with a checkmark apply. Colors identify a choice's purpose and do not automatically set I, NI, NP or D. Older choices without a saved purpose use Material / description (green). Configure their colors in your template for future reports; existing reports keep their saved template snapshot.

For **NI**, **Limitation** is optional. The first time you select **NI** with a blank limitation in a section, a brief reminder appears. It appears only once per section while you edit the report, even if you select **NI** for the entire section. If the same reason applies to several items, you can enter it once and leave the other limitations blank. Any explanation you enter appears with that component in the exported report. A blank limitation does not block finalization.

To remove a whole section from the current report, choose **× Remove section** just before **↑ Summaries** in the section heading and confirm. This removes the section, its components and its disclaimer, even if the section is already empty. Keep at least one section in the report. Use **Undo section removal** in the System Checks sidebar to restore the most recently removed section. Repeat to restore earlier sections in reverse order before leaving the report.

To remove a single component, choose the **×** beside its name and confirm. You cannot undo a single component removal. Both actions leave the template and other reports unchanged. Linked notes and photos move to **Other observations** and keep their existing summary inclusion settings.

A blank status means no status was recorded. Unchecked choices are displayed for reference and do not assert that the material or condition was observed. A component with no choices or notes has a blank details cell.

## 6. Write New Notes and Edit Notes

The text editor is bundled with AI anode and works offline. Select wording to apply bold, italic, underline or a text color; with no selection, the chosen style applies to your next words. Clear formatting removes styling from the selection, or resets the typing style at the cursor. Use **Ctrl+Z** to undo and **Ctrl+Y** or **Ctrl+Shift+Z** to redo. Pasted wording stays plain text; image pastes continue to add note photos. Existing formatted notes remain readable without a database conversion.

New Note and Edit Note remember the text color and bold choices you make, including **Ctrl+B**. Your next typed words and subsequent notes use those choices across reports and after reopening AI anode in the same browser on this computer. Choose a different color, toggle **Bold**, or use **Clear formatting** to change the remembered preference. Opening an existing note keeps its saved wording and formatting. These preferences do not change Fast notes or template scope formatting.

In the relevant checklist component, choose the **Add note** icon at the far right, after the **D** status box. Enter the observation, location and category, and add a recommended action where appropriate.

Selected categories use matching colored borders and radio dots: Defect/Action Needed (red), Marginal/Deferred Maintenance (orange-yellow), Recommendation (yellow), and Notes (blue). AI Revise has a rounded glass appearance in both light and dark themes.

New Note and Edit Note start with Photos, followed by the narrative, matching the layout used for summary notes. The checklist source appears once below the window title. The note keeps its original component association automatically; there is no duplicate component selector above Photos.

- Drag the note window's title bar to move it.
- Drag its bottom-right corner to adjust width and height.
- Select a Fast note on the left to append its wording to the narrative. You can append several entries and then edit the combined text. New insertions use plain text, preserving the Fast notes library's own formatting separately.
- Turn on **Add to summary** when a checklist note should appear in both summaries.
- Choose **Add note** or **Update note** to keep the changes. Cancel discards that editing session's unsaved changes.

Notes added directly in **Summary and pictures** always remain in both summaries; their Add to summary switch cannot be disabled. The summaries and System Checks refer to the same note, so editing one updates the other linked occurrences.

The text Summary shows narrative text. Summary and pictures shows the associated text and photographs. Click the report's links to move from a summary to the corresponding detailed note or checklist entry. The copy icon beside Summary copies text only.

Set up **AI & settings → Voice Input · OpenAI** first. Enter your own OpenAI API key and click **Save voice key**. This is separate from AI Revise; you may enter the same OpenAI key in both places. The voice key is encrypted for your Windows account and excluded from exported backups. The transcription service uses `gpt-transcribe`; internet, account access, and separate API billing are required.

Click **Voice input** (to the right of Clear formatting) in New Note or Edit Note. The first use in each report visit asks you to allow sending recordings to OpenAI. Cancel leaves the microphone off. Permission covers other notes while that report stays open; leaving or reopening the report, switching reports, or reopening the app requires a new confirmation. Your browser may also request microphone permission.

Speak in English, Chinese, Korean, or another supported language. Click **Stop** to send the recording for transcription and append the result to the narrative. Languages are detected automatically; browser language does not control recognition. The service keeps the original language instead of translating it. Use **AI Revise** afterward to polish or translate the wording according to your instructions. Review the transcript before saving; recognition accuracy varies.

Recordings stop and transcribe automatically after 3 minutes, with a 20 MB recording limit. **Cancel voice** stops capture and discards pending audio. A failed transcription leaves existing note text unchanged and keeps the recording in the open note's memory for **Retry**; retrying may incur another charge. Closing the note or hiding the app stops capture and discards any pending audio. AI anode does not save audio files to disk or include them in reports or backups. Saving a note waits for transcription to finish; it will not silently save after a failed transcription.

The Cancel and Add note / Update note buttons, together with the save/resize hint, sit under the right editing column. Fast notes can use the full height of the left column.

## 7. Add and mark photographs

Use **Add photos**, click the empty photo area, drop files, or paste a copied image. Supported formats are JPG, PNG and WebP, with up to 30 photos per note. Drag photographs to change their order. Use the corner X to remove a photo from the note.

In New Note and Edit Note, the photo toolbar contains rotate left/right, arrow, straight line, row of arrows, rectangle, circle, text, Undo, and Save photo. Click an editable mark directly to select it, then drag the mark or its handles to move, resize or rotate it where the tool supports that action. No separate selection or delete-mark button is needed. Use Undo to reverse an edit. The row-of-arrows tool draws separate parallel arrows without a connecting line at their tails; its icon matches. This also works in direct photo editing on the report page. New marks are red. Drag to place a shape or click its two endpoints. Press Escape to return to selection.

Choose **Save photo**, then **Add note** or **Update note** when working inside the note window. You can also edit directly on the report page using the small edit icon at the lower-right of a photo; Save photo finishes that inline edit.

Saved marks become part of the photo. After reopening, earlier flattened marks cannot be individually selected or undone. Keep the original photographs separately. The app compresses photos locally and preserves their proportions in the report's photo frames.

## 8. Maintain Fast notes

Open **Fast notes**, between Templates and User info. This is one shared library for all templates and reports.

Choose **Add Fast Note**, enter your reusable wording, and save it. Use the edit and delete controls to maintain entries. You can format library text, choose a background color, and reorder entries by dragging or with the arrows. Put frequent entries near the top to find them quickly in the note editor.

The library allows **50 entries**, with **350 words maximum per entry**. A new workspace starts with 11 owner-authorized Fast notes, preserving the original order, emphasis and background colors. These are editable examples: check each statement against the actual inspection before use. You can change or delete them, and add wording you wrote yourself or have permission to use. Upgrading an existing workspace does not replace its library or restore notes you deleted.

## 9. Save, check and finalize

Edits are autosaved; **Save now** requests an immediate save. Confirm that saving completed before exiting, refreshing or upgrading.

Use the **Summary** icon in the floating toolbar to jump directly to the text summary. It keeps your current edits and does not run a check. Choose **Mark finalized** when ready; it checks required information. Select a listed issue to jump to its source, correct it, and choose Mark finalized again. Later report changes return the report to draft.

Completeness checks catch missing fields; they do not verify that your inspection conclusions, advice or legal coverage are correct. Review the entire report before delivery.

If another window saved a newer revision, the app rejects an outdated save rather than overwriting it. Preserve unsaved work using the offered backup option before refreshing; avoid editing the same workspace in several windows at once.

## 10. Export and deliver

Return to **Reports**. The library's actions are ordered as follows:

| Action | Purpose |
| --- | --- |
| Open | Continue editing the report. |
| PDF Preview | View the printable report; the browser Print dialog can save a PDF. |
| Export PDF | Generate and download the report using an installed supported browser. |
| Export to Web Hosting | Publish or terminate one report using your configured Cloudflare Worker and private R2 storage. |
| Paid / Unpaid | Record payment manually. Yellow means Unpaid; green means Paid. Click to switch. Existing and new reports default to Unpaid. A published report's payment reminder updates at the same link. |
| Delete | Remove the report after confirmation. |

PDF Preview, exported PDFs and exported web reports use the same selected status colors as the editor: **I green, NI orange-yellow, NP gray, D red**, with white checkmarks. Unselected report boxes remain unfilled.

Review the exported PDF before sending it. If you change the report, export a new file; an older download does not update automatically.

**Export to Web Hosting** is a soft glass slide toggle in muted green. Drag its round handle all the way to the right to publish. After a confirmed publication, the toggle turns a muted rose color and reads **Terminate Web Hosting**; drag its handle left to take the report offline. There is no second confirmation dialog. An incomplete drag resets the handle. Keyboard users can focus the toggle and use Right/Left, Space, or Enter. Configure your own Cloudflare Worker and private R2 bucket in AI & settings first; see [Web Hosting Setup](WEB-HOSTING.md). After publication, use Copy link to share the report. If an operation is interrupted, use Check status or Terminate; AI anode never simulates success. Report Library actions use two rows: Open, PDF Preview, and Export PDF above Export to Web Hosting, Paid / Unpaid, and Delete. The compact toggle has a single-line label. There is no separate Download HTML button. A public hosting link is not automatically password-protected. Do not put client reports in the public AI anode source-code repository.

**Payment status:** All new and existing reports start as **Unpaid** (yellow). Click to mark **Paid** (green) after receiving payment; click again to reverse a mistake. For a hosted report, this updates the payment reminder at the same URL without uploading the photos again. Unpaid web reports show: “Payment Reminder: Payment for this inspection is still outstanding. Please arrange payment at your convenience.” Paid reports omit the reminder. There is no payment link, payment processing, or automatic payment verification. PDF Preview and exported PDFs stay unchanged. A failed cloud update keeps the local status and displays **Payment reminder not synced** with **Retry payment update**. An internet connection is needed only when updating an existing online publication.

## 11. Optional AI writing assistance

In **AI & settings**, configure an OpenAI-compatible HTTPS Chat Completions endpoint, model ID and your own API key. Save the settings. A prominent **✓ Key encrypted & saved** indicator confirms local storage, with **No need to enter it again.** below it. The same indicator appears for Voice Input. Saved keys remain hidden, and the empty key field says that the key is already saved; leave it blank to keep the existing key. This confirms storage, not an online connection or available API credit. In a note, request assistance only when you want that selected finding text sent to the provider.

In the **AI Instructions** card, write your own instructions in English or Chinese and click **Save** at the right of the card heading. They control the tone, amount of detail, organization and desired word count for every AI revision in all reports. You can save them before configuring an API key. For example: "Keep the wording concise and correct spelling and grammar." Or: "Use more than 50 English words, with clear, precise wording, while preserving all observations." Leaving the box blank and saving restores the default instructions.

The default instructions are:

> Rewrite the entire note in clear, concise, professional English. Correct spelling and grammar. Preserve all observations, locations, measurements, uncertainties, limitations, and recommendations. Translate non-English text into English. Do not add facts or conclusions.

Each AI request reads the latest saved instructions from this computer. Saving instructions does not rewrite existing notes. The AI is instructed to preserve facts and uncertainty even when asked for more words; a length target must not result in invented inspection details. Review the result. Instructions are stored with local AI settings, separately from report templates, and are not included in report exports or workspace JSON backups.

In **New Note / Edit Note**, click **AI Revise** once to polish all text currently in the Note / report narrative box, including every paragraph and any wording added from Fast notes. It sends the entire note even if you have selected only a few words. The AI is instructed to correct spelling, grammar, punctuation and awkward English while preserving the observations, measurements, recommendations, uncertainty and inspection limitations. Your saved instructions guide the wording; they must not lead to omitted inspection details or invented facts.

The result replaces the text in the same editor. Review, edit or delete the wording directly, then select **Add note / Update note** to save. There is no separate Undo AI revision button. Each subsequent click uses all of the current text. If you edit or close the note while a request is running, a late result will not overwrite your edits. Errors leave the original wording unchanged.

The full report, separate contact fields and photos are not sent by this feature. Anything typed into the note is part of that request. An API request may incur charges even if it fails, is timed out, or its result is discarded. AI can make mistakes; verify the wording before saving.

Internet access is required for AI calls and provider charges may apply. Your key is encrypted for your Windows user with DPAPI and is excluded from report exports and app JSON backups. Re-enter it when moving to a different computer or Windows account.

## AI Annotate in AI anode

To annotate a finished report in one pass, select the **AI annotate report** icon directly below **Summary** in the right-hand toolbar. Each Note is processed separately using its own narrative and photos; Notes without text/photos or with a completed AI pass are skipped. Internet and API fees apply. The button shows a rotating progress ring until processing and saving finish. Completed results save together automatically; there is no normal floating panel or extra save button. Hover over the button for progress details. If processing stops partway through, fully processed Notes are saved and the incomplete Note stays unchanged.

Review the saved arrows on the report page. Each photo has **Undo** immediately left of **Edit photo**; opening Edit photo hides that outside Undo and keeps the editor's Undo. Undo changes only that photo and preserves its original evidence and manual marks when removing AI arrows. If saving fails, the results remain available and an error panel provides **Retry save** without another AI request, or **Discard unsaved results**. Wait for automatic saving or resolve the error before exporting or exiting. Clicking AI again after a successful pass shows a brief explanation and sends no new request.

In New Note or Edit Note, clicking **AI Annotate** directly sends the current note and its photos to the configured vision-capable model together in one request per Note. There is no additional sending confirmation window. The note panel shows the sending scope, provider/model and API fee notice beside the controls. Suggestions appear on the photos in the draft only after the whole batch succeeds; each photo has a reason and uncertain locations receive no arrow. Review and adjust the marks, then select **Add note / Update note** to save. Editable marks and original photo data persist through reopening. Internet access and provider charges apply.

The AI first reads the entire Note, then compares its photos by their contents. A close view and a distant view may both illustrate the same roof debris; mixed bathroom or kitchen photos may match different issues. Neither photo order nor narrative order determines the match. Each photo is localized independently, and a wide view can remain unmarked when the target is only clear in a close-up.

For a visible defect, arrows must point to visible evidence. For a functional problem explicitly observed and recorded by the inspector, arrows may identify the corresponding equipment without guessing the hidden fault. For example, a clearly identifiable toilet may receive a component-reference arrow for reported looseness, or an identifiable refrigerator for a reported ice-maker problem; this does not mean the static photo proves the behavior or reveals the hidden part. Uncertain identity, speculative conditions and unrelated photos receive no arrow.

A single Note request supports up to 30 photos, 32 MiB of encoded photo data and 34 MiB including text. If the Note is too large, it remains unchanged and nothing is sent. Use fewer photos before trying again. Processing may take up to three minutes and can be cancelled. No automatic paid retry occurs. The selected model is unchanged.

After a complete successful batch, **AI Annotate** is locked for that Note. A successful no-location result also counts as completed, even if no arrow was drawn. The completed state is saved with the Note and remains after reopening it. Failed or cancelled requests leave the Note eligible for another run and do not apply partial arrows.

The **Undo** button at the end of each photo's drawing tools shares the same history as the outside Undo. Both reverse manual marks and AI annotations in the order they were made, newest first. For example, after AI adds arrows and you draw a rectangle, Undo removes the rectangle first, then the AI group. The latest 50 steps survive Save photo, Update note and reopening the app. Older editable photos without recorded history allow removal of the last remaining mark or AI group; older flattened marks cannot be separated from their image. Original image evidence is retained. There is no separate Original button. Save the Note to keep draft changes.

The square **Clear AI arrows** button beside **AI Annotate** removes only arrows tagged as AI-generated across the Note, preserves manual annotations, and unlocks another AI Annotate run for that Note. Save the Note to keep the cleared result and unlocked state. Use this action when you want fresh AI suggestions without losing manual marks.

While a request is running, the same square becomes **Cancel AI annotation**. Older AI-marked photos saved before version 0.1.1 may lack separate AI tags. For those photos, clearing asks for confirmation before restoring the retained original image; that legacy reset can also remove manual marks on the affected photos. Cancel that confirmation to keep them unchanged.

## 12. Backups, upgrades and storage

Use **Back up data** in the top-right header from any workspace page, or **Export backup** in **AI & settings**. Keep a copy on a separate drive. Backups contain your profile, templates, Fast notes, reports, photos and editable photo history, but not API keys or hosting configuration. The download can preserve current workspace edits even when a normal save fails. It also includes completed report AI results whose automatic save failed, without another AI request. A Note or Fast note that is still open as an unsubmitted draft is not part of the workspace backup; save that draft first when possible.

**Restore backup** replaces the current workspace after confirmation. Preserve current work first. Editing and exit are blocked while restoration is in progress, and a recovery snapshot of the previous workspace is retained. Invalid or oversized files are rejected without replacing the saved workspace. Settings and encrypted keys already on this computer are retained.

Default data location: `%LOCALAPPDATA%\AIanode\ai-anode.sqlite`. AI anode uses a separate browser profile and port 38474. It does not read or migrate the original HomeKanban or SoloInspect workspace. The optional AI anode pin is `%USERPROFILE%\.ai-anode-workspace.json`, with format `ai-anode-workspace-location`. A damaged or empty existing database stops startup instead of opening a blank replacement; missing pinned data or a missing database with recovery files also stops startup. Keep the data folder and its backups intact if this occurs. **Start-with-console.cmd** shows startup diagnostics. Only `AI_ANODE_DATA` selects a custom AI anode data folder. Known original data directories are rejected. To deliberately copy reports, export a JSON backup from the original app and restore it in AI anode; credentials and hosting settings are not transferred.

For an AI anode upgrade, export an AI anode backup, exit AI anode, and extract a new AI anode package into its own folder. Existing local reports and libraries remain in the independent data folder. Personal templates and Fast notes copied at the user's request remain local data and are not included in packaged defaults or public source. Keep the original HomeKanban installation and shortcuts intact.

**Saving a Note.** The local service commits each change to SQLite before confirming the save. An ordinary text edit reuses the saved photos. If other edits are pending, the app may save the whole workspace. After an interruption, reopen this version or a newer compatible version to recover committed changes. Always use **Exit AI anode** before switching installations. Copying a running database file alone can miss saved data. Use **Back up data** for a portable copy.

**Automatic recovery.** The app writes a complete recovery file before the first change in a session, at intervals of 15 minutes or 25 saves during editing, before removal of reports, checklist sections, notes or photos, and on normal exit if changes remain since the last snapshot. Each recovery file is checked after writing and can be opened through **Restore backup**. A recovery point can cover several saves. Keep separate backups on another drive.

**Retention.** Only automatic backups registered by this version are rotated. AI anode keeps the 10 most recent, plus the last one for each of the last 14 days with snapshots. Earlier versions' backups, manual exports, pre-restore and pre-migration copies stay in place. Cached exports also remain on disk.

Saving and restoring use the same 100 MiB workspace limit across all reports, including photos. The importer can read files up to 200 MiB for older indented backups. Keep your original photos separately and monitor free disk space.

## 13. Troubleshooting

- **Nothing opens:** check that the ZIP was fully extracted and `app` and `runtime` are beside AI anode.exe. Run Start-with-console.cmd for startup diagnostics.
- **Browser says it cannot connect:** start AI anode.exe; the local service must be running.
- **PDF fails:** verify Edge or Chrome is installed. Try PDF Preview and the browser's Print > Save as PDF. Check disk space, and keep a backup before troubleshooting.
- **Old content in a PDF:** save the report, then export again. Already downloaded PDFs are independent files.
- **An upgrade looks unchanged:** save work, use Exit AI anode, and open the new package. The desktop shortcut may still point to the old folder.
- **Need support:** describe the steps, version and error message in a GitHub issue. Use synthetic examples; do not attach client reports, photos, API keys or backups to a public issue.

## License

AI anode's code and documentation are MIT licensed. You may use it free of charge for personal or commercial inspections, modify it and redistribute it while preserving the required notices. There is no warranty. See LICENSE and THIRD_PARTY_NOTICES.md in the package. Separate AI services, hosting and imported content have their own terms.

The report editor uses a compact System Checks directory with room for approximately twelve characters per line. Longer section names wrap without being shortened or clipped. The directory sits closer to the left navigation so the right writing area has more space; completion colors and drag handles remain available.

## 15. Save and recovery fixes in 0.18.42

If you continue typing while a Fast note is being saved, the editor remains open with the newer changes. Click Save again to store those changes. If a save fails, retry or cancel the draft; cancelling does not update the saved Fast note. A failed new-report creation can also be retried without generating duplicate reports.

## Report home filters

Report home has three compact filters above the library: Unfinished reports, Unpaid inspections and Web-hosted reports. Select one to show its reports. Select the same card again, or choose Show all reports beside the library heading, to clear the filter. This also works when no reports match. Search property or client applies within the selected filter; clearing the filter preserves the search text.

Hosting counts use locally recorded publication state. Unverified publications remain included so you can use Check status or terminate them. Hover over the Web-hosted reports card to see whether any need verification. Nothing is automatically published or terminated by selecting a filter.

The library displays ten reports per page. Addresses wrap without truncation. Create report is beside Search; Back up data remains at the top right beside the save status. Exit AI anode is above the local workspace path. Each report retains Open, PDF Preview, Export PDF, the slide-to-publish/terminate switch, Paid/Unpaid and Delete. Published rows retain Published, Check status, Copy link and Open web report, together with any recovery actions.

## Recent interface refinements (0.18.94)

Property address, Client name and Client email have copy icons beside their inputs. Click an icon to copy the current field text. If clipboard access is unavailable, a dialog selects the text for Ctrl+C. Empty fields leave the clipboard unchanged. These inputs and Inspection time are narrower; Inspection time has no copy icon.

New Note and Edit Note start with a 120 px narrative area, half the previous minimum height. Longer notes scroll, and the editor remains resizable. The editor's text Summary displays explicit consecutive numbers within each category, recalculated when notes are removed, excluded or moved to another category. Picture summaries and PDF/web export content retain their established numbering.

Report-library web-hosting sliders use a compact width, with labels centered in the area beside the circular thumb. Arrow thumbs remain vertically centered during dragging.

