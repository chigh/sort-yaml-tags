# Sort YAML Tags (Obsidian Plugin)

Alphabetize the `tags` array in your note's YAML frontmatter - nothing more, nothing less. It preserves your multi-line list style and provides:

* A Command Palette action: **Sort YAML tags (alphabetical)**
* An optional setting: **Auto-sort on save** (off by default)
* Case-insensitive sorting by default (configurable)

---

## Why?

If you keep frontmatter like:

```yaml
---
tags:
  - zeta
  - Alpha
  - beta
---
```

this plugin turns it into:

```yaml
---
tags:
  - Alpha
  - beta
  - zeta
---
```

It also strips a leading `#` if you accidentally paste hashtags (e.g., `#tag1` → `tag1`).

---

## Features

* **Single purpose:** only touches the `tags` property in YAML frontmatter.
* **Preserves list style:** keeps the dash list format and indentation when possible.
* **Command or automatic:** run it from the Command Palette or enable auto-sort on save.
* **Case options:** case-insensitive by default; toggle case-sensitive sorting in settings.

---

## Requirements

* **Obsidian**: v1.4.0 or newer
* **Platforms**: Desktop and Mobile

---

## Installation (Manual)

1. In Obsidian, go to **Settings → Community plugins** and disable **Restricted mode**.
2. Click **Open plugins folder**.
3. Create a new folder named `sort-yaml-tags`.
4. Place these files inside it:

   * `manifest.json`
   * `main.js`
5. Back in Obsidian, go to **Community plugins → Installed plugins** and enable **Sort YAML Tags**.

> Tip: If you later publish this to a Git repo, you (or others) can install it via the BRAT plugin. Until then, manual install is simplest.

---

## Usage

### Command Palette

Open the **Command Palette** (`Cmd/Ctrl+P`) and run **Sort YAML tags (alphabetical)**.

### Auto-sort on save (optional)

Open **Settings → Sort YAML Tags** and enable **Auto-sort on save** to alphabetize the `tags` list whenever the file is saved/modified.

### Case sensitivity

In **Settings → Sort YAML Tags**, toggle **Case-sensitive sort**. With it off (default), `Alpha` and `alpha` sort together.

---

## Behavior details

* **Scope:** Only the top-level `tags` property in YAML frontmatter is sorted. Body hashtags and other frontmatter keys (e.g., `aliases`) are not changed.
* **Formatting preservation:**

  * If your tags are a multi-line dash list, the plugin preserves that style and indentation.
  * If your tags are inline (e.g., `tags: [zeta, Alpha, beta]`), the plugin sorts them and writes them back via Obsidian's frontmatter helper, which may use your vault's default style.
* **Sanitization:** Leading `#` is removed from each tag.
* **Duplicates:** The plugin **does not** deduplicate by design. If you want dedupe, use an external linter or open an issue/PR to make it optional.
* **No network, no telemetry:** It only edits the current file when invoked or on save (if enabled).

---

## Examples

**Before**

```yaml
---
tags:
  - zeta
  - Alpha
  - beta
---
```

**After (case-insensitive)**

```yaml
---
tags:
  - Alpha
  - beta
  - zeta
---
```

**After (case-sensitive)**

```yaml
---
tags:
  - Alpha
  - beta
  - zeta
---
```

---

## Known limitations

* Requires valid YAML frontmatter delimited by `---` … `---` at the top of the note.
* Only sorts a single `tags` field. Multiple `tags` keys in frontmatter are not supported.
* Non-string values inside `tags` are coerced to strings for sorting.

---

## Vault safety

* Changes are made in-place to the active file (for the command), or to the file being saved (for auto-sort). Consider using version control or Obsidian's File Recovery if you want an undo history across sessions.

---

## Changelog

* **1.0.0** - Initial release

---

## Contributing

Issues and PRs welcome. Ideas:

* Optional de-duplication
* Custom sort (locale, ignoring punctuation, etc.)
* Per-vault include/exclude patterns
