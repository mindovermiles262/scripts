# Workbench Tint

Color your VS Code workspace so you can tell windows apart at a glance. A minimal, modern successor to Peacock.

## How it works

The extension writes to `workbench.colorCustomizations` in your **workspace** settings (`.vscode/settings.json`), so each project keeps its own color. It only ever touches the keys it manages — your hand-written color customizations are preserved, including on reset.

Foreground colors (text/icons) are chosen automatically using WCAG relative luminance, so text stays readable on any tint.

## Commands

| Command | What it does |
|---|---|
| `Tint: Enter a Color` | Type a hex color (`#1857a4`, `abc`, `1857A4` all work) |
| `Tint: Pick a Favorite Color` | Quick-pick from your favorites list |
| `Tint: Random Color` | Surprise me |
| `Tint: Lighten / Darken Current Color` | Nudge the current tint by 10% |
| `Tint: Save Current Color as Favorite` | Add the current color to your (global) favorites |
| `Tint: Reset Workspace Colors` | Remove only the keys this extension manages |

## Settings

- `workbenchTint.affectedElements` — any of `titleBar`, `activityBar`, `statusBar`, `windowBorder`. Default: title, activity, and status bars.
- `workbenchTint.favorites` — array of `{ "name": "...", "value": "#rrggbb" }`.
- `workbenchTint.currentColor` — managed by the extension; the tint applied to this workspace.

Note: `windowBorder` requires the custom title bar (`"window.titleBarStyle": "custom"`) and has limited effect on macOS.

## Development

Plain JavaScript, no build step. Source lives in `src/` (`extension.js` is the entry point).

Open the folder in VS Code and press **F5** to launch an Extension Development Host with the extension loaded.

## Packaging & publishing

```bash
npm install -g @vscode/vsce
vsce package --no-dependencies   # or: npm run package; produces workbench-tint-0.1.0.vsix
code --install-extension workbench-tint-0.1.0.vsix   # install locally
```

To publish to the Marketplace you'll need a publisher account (https://marketplace.visualstudio.com/manage) — update the `publisher` field in `package.json` to your publisher ID first, then `vsce publish`.

## Ideas for future versions

- Remember colors per-repo without writing to `.vscode/settings.json` (use `Memento`/globalState keyed by folder path, applied on activation) so the color isn't committed to git
- Auto-assign a color on first open (deterministic hash of the folder path)
- Status bar item showing the current color with a click-to-change action
- Remote/container indicator colors
