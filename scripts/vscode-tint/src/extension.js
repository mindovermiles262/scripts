"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.activate = activate;
exports.deactivate = deactivate;
const vscode = require("vscode");
const color_1 = require("./color");
/**
 * Every workbench color key this extension might write, grouped by element.
 * Reset removes exactly these keys and nothing else, so we never clobber
 * color customizations the user set by hand for other parts of the UI.
 */
const KEYS_BY_ELEMENT = {
    titleBar: [
        "titleBar.activeBackground",
        "titleBar.activeForeground",
        "titleBar.inactiveBackground",
        "titleBar.inactiveForeground",
    ],
    activityBar: [
        "activityBar.background",
        "activityBar.foreground",
        "activityBar.inactiveForeground",
        "activityBar.activeBorder",
        "activityBarBadge.background",
        "activityBarBadge.foreground",
    ],
    statusBar: [
        "statusBar.background",
        "statusBar.foreground",
        "statusBarItem.hoverBackground",
        "statusBarItem.remoteBackground",
        "statusBarItem.remoteForeground",
    ],
    windowBorder: ["window.activeBorder", "window.inactiveBorder"],
};
const ALL_MANAGED_KEYS = Object.values(KEYS_BY_ELEMENT).flat();
function buildCustomizations(color, elements) {
    const fg = (0, color_1.contrastForeground)(color);
    const fgDim = (0, color_1.inactiveForeground)(color);
    const out = {};
    if (elements.includes("titleBar")) {
        out["titleBar.activeBackground"] = color;
        out["titleBar.activeForeground"] = fg;
        out["titleBar.inactiveBackground"] = (0, color_1.adjust)(color, -0.25);
        out["titleBar.inactiveForeground"] = fgDim;
    }
    if (elements.includes("activityBar")) {
        out["activityBar.background"] = color;
        out["activityBar.foreground"] = fg;
        out["activityBar.inactiveForeground"] = fgDim;
        out["activityBar.activeBorder"] = fg;
        out["activityBarBadge.background"] = (0, color_1.adjust)(color, -0.4);
        out["activityBarBadge.foreground"] = (0, color_1.contrastForeground)((0, color_1.adjust)(color, -0.4));
    }
    if (elements.includes("statusBar")) {
        out["statusBar.background"] = color;
        out["statusBar.foreground"] = fg;
        out["statusBarItem.hoverBackground"] = (0, color_1.adjust)(color, 0.15);
        out["statusBarItem.remoteBackground"] = (0, color_1.adjust)(color, -0.3);
        out["statusBarItem.remoteForeground"] = (0, color_1.contrastForeground)((0, color_1.adjust)(color, -0.3));
    }
    if (elements.includes("windowBorder")) {
        out["window.activeBorder"] = color;
        out["window.inactiveBorder"] = (0, color_1.adjust)(color, -0.4);
    }
    return out;
}
function getAffectedElements() {
    return vscode.workspace
        .getConfiguration("workbenchTint")
        .get("affectedElements", ["titleBar", "activityBar", "statusBar"]);
}
function getCurrentColor() {
    return vscode.workspace
        .getConfiguration("workbenchTint")
        .get("currentColor", "");
}
async function applyColor(color) {
    if (!vscode.workspace.workspaceFolders?.length) {
        vscode.window.showWarningMessage("Workbench Tint: open a folder or workspace first — colors are stored in workspace settings.");
        return;
    }
    const wb = vscode.workspace.getConfiguration("workbench");
    const existing = wb.get("colorCustomizations") ?? {};
    // Start from the user's existing customizations, drop only our managed keys,
    // then layer the new tint on top.
    const cleaned = Object.fromEntries(Object.entries(existing).filter(([key]) => !ALL_MANAGED_KEYS.includes(key)));
    const next = { ...cleaned, ...buildCustomizations(color, getAffectedElements()) };
    await wb.update("colorCustomizations", next, vscode.ConfigurationTarget.Workspace);
    await vscode.workspace
        .getConfiguration("workbenchTint")
        .update("currentColor", color, vscode.ConfigurationTarget.Workspace);
}
async function resetColors() {
    const wb = vscode.workspace.getConfiguration("workbench");
    const existing = wb.get("colorCustomizations") ?? {};
    const cleaned = Object.fromEntries(Object.entries(existing).filter(([key]) => !ALL_MANAGED_KEYS.includes(key)));
    await wb.update("colorCustomizations", Object.keys(cleaned).length ? cleaned : undefined, vscode.ConfigurationTarget.Workspace);
    await vscode.workspace
        .getConfiguration("workbenchTint")
        .update("currentColor", undefined, vscode.ConfigurationTarget.Workspace);
}
function activate(context) {
    const register = (id, fn) => context.subscriptions.push(vscode.commands.registerCommand(id, fn));
    register("workbenchTint.enterColor", async () => {
        const input = await vscode.window.showInputBox({
            prompt: "Enter a hex color (e.g. #1857a4 or abc)",
            placeHolder: "#1857a4",
            validateInput: (v) => ((0, color_1.normalizeHex)(v) ? undefined : "Not a valid hex color"),
        });
        if (!input) {
            return;
        }
        const color = (0, color_1.normalizeHex)(input);
        if (color) {
            await applyColor(color);
        }
    });
    register("workbenchTint.pickFavorite", async () => {
        const favorites = vscode.workspace
            .getConfiguration("workbenchTint")
            .get("favorites", []);
        if (!favorites.length) {
            vscode.window.showInformationMessage("Workbench Tint: no favorites configured.");
            return;
        }
        const pick = await vscode.window.showQuickPick(favorites.map((f) => ({ label: f.name, description: f.value })), { placeHolder: "Pick a favorite color" });
        if (pick?.description) {
            const color = (0, color_1.normalizeHex)(pick.description);
            if (color) {
                await applyColor(color);
            }
            else {
                vscode.window.showErrorMessage(`Workbench Tint: favorite "${pick.label}" has an invalid color value.`);
            }
        }
    });
    register("workbenchTint.randomColor", async () => {
        await applyColor((0, color_1.randomColor)());
    });
    register("workbenchTint.lighten", async () => {
        const current = getCurrentColor();
        if (!current) {
            vscode.window.showInformationMessage("Workbench Tint: no color applied yet.");
            return;
        }
        await applyColor((0, color_1.adjust)(current, 0.1));
    });
    register("workbenchTint.darken", async () => {
        const current = getCurrentColor();
        if (!current) {
            vscode.window.showInformationMessage("Workbench Tint: no color applied yet.");
            return;
        }
        await applyColor((0, color_1.adjust)(current, -0.1));
    });
    register("workbenchTint.saveAsFavorite", async () => {
        const current = getCurrentColor();
        if (!current) {
            vscode.window.showInformationMessage("Workbench Tint: no color applied yet.");
            return;
        }
        const name = await vscode.window.showInputBox({
            prompt: `Name for ${current}`,
            placeHolder: "e.g. My Project Blue",
        });
        if (!name) {
            return;
        }
        const config = vscode.workspace.getConfiguration("workbenchTint");
        const favorites = config.get("favorites", []);
        await config.update("favorites", [...favorites, { name, value: current }], vscode.ConfigurationTarget.Global);
        vscode.window.showInformationMessage(`Workbench Tint: saved "${name}".`);
    });
    register("workbenchTint.reset", resetColors);
}
function deactivate() {
    // nothing to clean up
}
//# sourceMappingURL=extension.js.map