'use strict';

const { Plugin, Notice, Setting, PluginSettingTab } = require('obsidian');

const DEFAULT_SETTINGS = {
  autoSortOnSave: false,
  caseSensitive: false,
  debounceMs: 400
};

module.exports = class SortYamlTagsPlugin extends Plugin {
  async onload() {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
    this.debouncers = new Map();         // path -> timeout id
    this.inFlight = new Set();           // file paths currently being processed
    this.lastWriteByUs = new Map();      // path -> timestamp of last write

    // Command palette action
    this.addCommand({
      id: 'sort-yaml-tags',
      name: 'Sort YAML tags (alphabetical)',
      callback: async () => {
        const file = this.app.workspace.getActiveFile();
        if (!file) return new Notice('No active file.');
        const changed = await this.sortFileTags(file);
        new Notice(changed ? 'YAML tags sorted.' : 'Tags already sorted or not found.');
      },
    });

    // Auto-run on modify, debounced
    this.registerEvent(this.app.vault.on('modify', (file) => {
      if (!this.settings.autoSortOnSave) return;
      if (!file || file.extension !== 'md') return;

      const now = Date.now();
      const last = this.lastWriteByUs.get(file.path) || 0;
      // If we just wrote this file, don't immediately react to our own change
      if (now - last < Math.max(250, this.settings.debounceMs)) return;

      // Debounce per file path
      const prev = this.debouncers.get(file.path);
      if (prev) window.clearTimeout(prev);
      const id = window.setTimeout(() => {
        this.sortFileTags(file).catch((e) => console.error('Sort YAML Tags (auto):', e));
      }, this.settings.debounceMs);
      this.debouncers.set(file.path, id);
    }));

    // Settings tab
    this.addSettingTab(new SortYamlTagsSettingTab(this.app, this));
  }

  async sortFileTags(file) {
    const path = file.path;
    if (this.inFlight.has(path)) return false;
    this.inFlight.add(path);
    try {
      const cache = this.app.metadataCache.getFileCache(file);
      if (!cache || !cache.frontmatter) return false;

      // Pull tags as Obsidian parsed them (no regex parsing). If there's no tags key, bail.
      let before = cache.frontmatter['tags'];
      if (before === undefined || before === null) return false;

      // Normalize to array of strings
      let arr = Array.isArray(before) ? [...before] : [String(before)];
      arr = arr.map(s => String(s).trim())
               .filter(Boolean)
               .map(s => s.replace(/^#/, '')); // strip accidental leading '#'

      // Sort with optional case sensitivity
      const sorted = [...arr].sort((a, b) =>
        this.settings.caseSensitive
          ? a.localeCompare(b)
          : a.localeCompare(b, undefined, { sensitivity: 'base' })
      );

      // If nothing would change, do nothing (avoids feedback loops with other plugins)
      const unchanged = arr.length === sorted.length && arr.every((v, i) => v === sorted[i]);
      if (unchanged) return false;

      // Write tags using the official helper (keeps YAML fences correct)
      await this.app.fileManager.processFrontMatter(file, (fm) => {
        fm.tags = sorted;
      });

      // Mark our write to suppress immediate re-trigger
      this.lastWriteByUs.set(path, Date.now());
      return true;
    } catch (e) {
      console.error('Sort YAML Tags (command):', e);
      return false;
    } finally {
      this.inFlight.delete(path);
    }
  }
};

class SortYamlTagsSettingTab extends PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }
  display() {
    const { containerEl } = this;
    containerEl.empty();
    containerEl.createEl('h2', { text: 'Sort YAML Tags' });

    new Setting(containerEl)
      .setName('Auto-sort on save')
      .setDesc('Alphabetize the "tags" array when the file changes (debounced).')
      .addToggle(t => t
        .setValue(this.plugin.settings.autoSortOnSave)
        .onChange(async (v) => {
          this.plugin.settings.autoSortOnSave = v;
          await this.plugin.saveData(this.plugin.settings);
        })
      );

    new Setting(containerEl)
      .setName('Case-sensitive sort')
      .setDesc('If off (default), sorting ignores case (A=a).')
      .addToggle(t => t
        .setValue(this.plugin.settings.caseSensitive)
        .onChange(async (v) => {
          this.plugin.settings.caseSensitive = v;
          await this.plugin.saveData(this.plugin.settings);
        })
      );

    new Setting(containerEl)
      .setName('Debounce (ms)')
      .setDesc('Delay after a save/change before sorting. Increase if you use other YAML-updating plugins.')
      .addSlider(s => s
        .setLimits(0, 2000, 50)
        .setValue(this.plugin.settings.debounceMs)
        .onChange(async (v) => {
          this.plugin.settings.debounceMs = v;
          await this.plugin.saveData(this.plugin.settings);
        })
        .setDynamicTooltip()
      );
  }
}
