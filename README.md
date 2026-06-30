# Hide Markdown Syntax

An Obsidian plugin for a clean, distraction-free **live editor**: hide markdown
syntax markers in Live Preview **even on the line you're editing** — so you
never see `**`, `#`, `==`, `[[ ]]`, backticks, and friends while you write.

Obsidian's built-in Live Preview only hides syntax on *inactive* lines; the
moment your cursor lands on a line, the raw markers reappear. This plugin keeps
them hidden, giving you a true WYSIWYG-style editing experience.

## Features

- **Hide everything (callout-safe)** — one mode that hides *every* syntax
  marker type at once (bold, italic, headings, links, code, math, footnotes,
  comments, escapes, lists, blockquotes…) while leaving **callouts fully
  intact**. Callouts are built on blockquote syntax, so the plugin detects
  callout lines and never strips the `>` they need to render.
- **Choose elements** — prefer fine-grained control? Toggle each marker type
  individually: bold/italic, headings, lists, links, inline code, highlight,
  strikethrough, math, task checkboxes, escape backslashes, and (plain-only)
  blockquotes.
- **Toggle command** — bind a hotkey to flip syntax hiding on/off instantly for
  when you *do* need to grab a raw marker.

## How it works

The plugin injects scoped CSS targeting CodeMirror's `.cm-formatting` marker
classes in Live Preview. The "hide everything" mode uses the generic
`.cm-formatting` class (so it covers any marker type) combined with a
`.cm-line:not(.HyperMD-callout)` guard, which is what keeps callouts rendering
correctly.

## Notes & limitations

- **Live Preview only.** Source mode always shows raw markers by design, and
  Reading mode never shows them.
- Hiding markers makes them invisible to *click*, not to *type* — editing the
  hidden markers can be fiddly. Use the toggle command (or "Choose elements"
  mode) when you need a specific marker visible.

## Install (via BRAT)

This plugin is distributed through
[BRAT](https://github.com/TfTHacker/obsidian42-brat):

1. Install the **BRAT** plugin from the Community Plugins store and enable it.
2. Run the command **BRAT: Add a beta plugin for testing**.
3. Paste: `https://github.com/patnaik93/obsidian-hide-syntax`
4. Enable **Hide Markdown Syntax** under Settings → Community plugins.

### Manual install

Copy `main.js` and `manifest.json` into
`<vault>/.obsidian/plugins/hide-syntax/`, then enable the plugin.

## License

[MIT](LICENSE)
