# Changelog

All notable changes to **Sort YAML Tags** will be documented in this file.

This project follows the spirit of [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and uses [Semantic Versioning](https://semver.org/).

---

## [Unreleased]

### Added
-

### Changed
-

### Fixed
-


## [1.1.0] - 2025-08-31
### Added
-

### Changed
-

### Fixed
-

## [1.1.0] - 2025-08-31
### Added
-

### Changed
-

### Fixed
-

## [1.1.0] - 2025-08-31
### Added
-

### Changed
-

### Fixed
-

---

## [1.1.0] - 2025-08-31
### Added
- **Debounce setting** (default: 400ms) to delay auto-sort after file changes. Helps avoid races with other plugins that also update frontmatter on save.
- **Re-entrancy/loop guard** to avoid reacting to the plugin’s own writes and reduce the chance of feedback loops.

### Changed
- **Safer implementation**: Removed the regex-based frontmatter parsing path and now rely exclusively on Obsidian’s `processFrontMatter` for reading/writing the `tags` array.
- Only perform a write when the sorted tag order actually differs from the current order (prevents unnecessary saves and plugin ping-pong).

### Fixed
- Resolved a bug that could misinterpret the YAML closing fence `---` as a list item, leading to a stray `- --` tag and broken frontmatter rendering in some notes.

### Upgrade notes
- After updating, if you have notes affected by the earlier bug, correct the frontmatter fence once (place the closing `---` right after the `tags` block and remove any `- --` line), then save. The plugin will leave the fence alone going forward.
- If you use plugins like **Update time on edit**, consider increasing the **Debounce** value (e.g., 400–800ms) so sorting runs after other metadata updates.

---

## [1.0.0] - 2025-08-29
### Added
- Initial release. Command palette action **“Sort YAML tags (alphabetical)”**.
- Optional **Auto-sort on save** (off by default).
- Case-insensitive sorting by default, with a case-sensitive option.

---

*Date format: YYYY-MM-DD.*

