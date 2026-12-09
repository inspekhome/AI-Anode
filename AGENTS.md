# HomeKanban AI Lab

This is a separate application derived from HomeKanban 0.18.97.

- Work only inside this project for AI Lab changes.
- Do not modify the sibling 单机验房软件 project, original HomeKanban installation, shortcuts, database, recovered workspace pin, or release channel.
- Keep the Lab executable, port, database, session cookie, browser profile, configuration variables and output package separate from HomeKanban.
- Do not auto-import real reports, API keys or hosting settings. Use synthetic data for development and tests.
- AI Annotate uses the current note as evidence to limit photo targets. Uncertain localization must produce no arrow. Suggestions remain editable and require normal note saving; preserve original image evidence.
- Use runtime/node.exe (Node 24), not a global Node 20 binary, for tests. Create test data under work/.
- Never publish or update the original HomeKanban release from this repository.
