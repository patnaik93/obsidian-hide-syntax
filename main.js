"use strict";

const { Plugin, PluginSettingTab, Setting } = require("obsidian");

const ROOT = ".markdown-source-view.mod-cm6 ";

/**
 * Callout lines carry the `.HyperMD-callout` class. Excluding them means we
 * can hide the blockquote `>` (and every other marker) on plain blockquotes
 * without breaking callout rendering — Obsidian needs the `>` to draw the box.
 */
const NOT_CALLOUT = ".cm-line:not(.HyperMD-callout) ";

/**
 * Per-element selectors for "custom" mode. Each maps to the CodeMirror
 * `.cm-formatting-*` class(es) for that marker. The blockquote entry is
 * callout-aware so plain blockquotes lose their `>` but callouts survive.
 */
const ELEMENTS = [
  { key: "bold",      label: "Bold / italic (* _)",      sels: [".cm-formatting-strong", ".cm-formatting-em"] },
  { key: "heading",   label: "Heading hashes (#)",       sels: [".cm-formatting-header"] },
  { key: "list",      label: "List bullets (- * 1.)",    sels: [".cm-formatting-list"] },
  { key: "link",      label: "Link / wikilink brackets", sels: [".cm-formatting-link", ".cm-formatting-link-string"] },
  { key: "code",      label: "Inline code (`)",          sels: [".cm-formatting-code"] },
  { key: "highlight", label: "Highlight (==)",           sels: [".cm-formatting-highlight"] },
  { key: "strike",    label: "Strikethrough (~~)",       sels: [".cm-formatting-strikethrough"] },
  { key: "math",      label: "Math delimiters ($ $$)",   sels: [".cm-formatting-math"] },
  { key: "task",      label: "Task checkbox ([ ])",      sels: [".cm-formatting-task"] },
  { key: "escape",    label: "Escape backslash (\\)",    sels: [".cm-formatting-escape"] },
  { key: "quote",     label: "Blockquote (>) — plain only, callouts kept", sels: [NOT_CALLOUT + ".cm-formatting-quote"] },
];

const DEFAULT_SETTINGS = {
  enabled: true,
  // "all" = hide every marker (callout-safe). "custom" = use per-element toggles.
  mode: "all",
  bold: true, heading: true, list: true, link: true, code: true,
  highlight: true, strike: true, math: true, task: true, escape: true, quote: true,
};

const STYLE_EL_ID = "hide-syntax-styles";

class HideSyntaxPlugin extends Plugin {
  async onload() {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());

    this.styleEl = document.createElement("style");
    this.styleEl.id = STYLE_EL_ID;
    document.head.appendChild(this.styleEl);

    this.addSettingTab(new HideSyntaxSettingTab(this.app, this));

    this.addCommand({
      id: "toggle-hide-syntax",
      name: "Toggle hide markdown syntax",
      callback: async () => {
        this.settings.enabled = !this.settings.enabled;
        await this.saveSettings();
      },
    });

    this.applyStyles();
  }

  onunload() {
    if (this.styleEl) this.styleEl.remove();
  }

  buildCss() {
    if (this.settings.mode === "all") {
      // Generic `.cm-formatting` covers every marker type — bold, headings,
      // links, code, math, footnotes, comments, escapes, lists, etc. — in one
      // rule. NOT_CALLOUT keeps callouts intact.
      return `${ROOT}${NOT_CALLOUT}.cm-formatting {\n  display: none;\n}`;
    }
    const selectors = ELEMENTS
      .filter((e) => this.settings[e.key])
      .flatMap((e) => e.sels)
      .map((s) => ROOT + s);
    return selectors.length ? `${selectors.join(",\n")} {\n  display: none;\n}` : "";
  }

  applyStyles() {
    this.styleEl.textContent = this.settings.enabled ? this.buildCss() : "";
  }

  async saveSettings() {
    await this.saveData(this.settings);
    this.applyStyles();
  }
}

class HideSyntaxSettingTab extends PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display() {
    const { containerEl } = this;
    containerEl.empty();

    new Setting(containerEl)
      .setName("Hide markdown syntax")
      .setDesc("Master switch. Hides syntax markers in Live Preview, even on the line you're editing.")
      .addToggle((t) =>
        t.setValue(this.plugin.settings.enabled).onChange(async (v) => {
          this.plugin.settings.enabled = v;
          await this.plugin.saveSettings();
        })
      );

    new Setting(containerEl)
      .setName("Mode")
      .setDesc("\"Hide everything\" is the true never-see-syntax mode (callouts always kept). \"Choose elements\" lets you keep specific markers visible.")
      .addDropdown((d) =>
        d
          .addOption("all", "Hide everything (callout-safe)")
          .addOption("custom", "Choose elements")
          .setValue(this.plugin.settings.mode)
          .onChange(async (v) => {
            this.plugin.settings.mode = v;
            await this.plugin.saveSettings();
            this.display(); // re-render so element toggles show/hide
          })
      );

    if (this.plugin.settings.mode !== "custom") return;

    containerEl.createEl("h3", { text: "Elements to hide" });

    for (const el of ELEMENTS) {
      new Setting(containerEl).setName(el.label).addToggle((t) =>
        t.setValue(this.plugin.settings[el.key]).onChange(async (v) => {
          this.plugin.settings[el.key] = v;
          await this.plugin.saveSettings();
        })
      );
    }
  }
}

module.exports = HideSyntaxPlugin;
