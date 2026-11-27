"use strict";
/**
 * Small color utility module — no dependencies.
 * All colors are handled as "#rrggbb" strings.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.normalizeHex = normalizeHex;
exports.hexToRgb = hexToRgb;
exports.rgbToHex = rgbToHex;
exports.relativeLuminance = relativeLuminance;
exports.contrastForeground = contrastForeground;
exports.inactiveForeground = inactiveForeground;
exports.adjust = adjust;
exports.randomColor = randomColor;
const HEX_RE = /^#?([0-9a-fA-F]{6})$/;
const SHORT_HEX_RE = /^#?([0-9a-fA-F]{3})$/;
/** Normalize user input like "1857a4", "#1857A4", "#abc" to "#rrggbb", or null if invalid. */
function normalizeHex(input) {
    const trimmed = input.trim();
    const long = HEX_RE.exec(trimmed);
    if (long) {
        return `#${long[1].toLowerCase()}`;
    }
    const short = SHORT_HEX_RE.exec(trimmed);
    if (short) {
        const [a, b, c] = short[1];
        return `#${a}${a}${b}${b}${c}${c}`.toLowerCase();
    }
    return null;
}
function hexToRgb(hex) {
    const m = HEX_RE.exec(hex);
    if (!m) {
        throw new Error(`Invalid hex color: ${hex}`);
    }
    const n = parseInt(m[1], 16);
    return { r: (n >> 16) & 0xff, g: (n >> 8) & 0xff, b: n & 0xff };
}
function rgbToHex({ r, g, b }) {
    const to2 = (v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, "0");
    return `#${to2(r)}${to2(g)}${to2(b)}`;
}
/** WCAG relative luminance (0 = black, 1 = white). */
function relativeLuminance(hex) {
    const { r, g, b } = hexToRgb(hex);
    const chan = (v) => {
        const s = v / 255;
        return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * chan(r) + 0.7152 * chan(g) + 0.0722 * chan(b);
}
/** Pick a readable foreground (near-white or near-black) for the given background. */
function contrastForeground(backgroundHex) {
    return relativeLuminance(backgroundHex) > 0.3 ? "#15202b" : "#e7e7e7";
}
/** A dimmer version of the foreground, for inactive/secondary text. */
function inactiveForeground(backgroundHex) {
    return relativeLuminance(backgroundHex) > 0.3 ? "#15202b99" : "#e7e7e799";
}
/** Lighten (positive amount) or darken (negative) by a 0–1 fraction of the distance to white/black. */
function adjust(hex, amount) {
    const { r, g, b } = hexToRgb(hex);
    const mix = (v) => amount >= 0 ? v + (255 - v) * amount : v * (1 + amount);
    return rgbToHex({ r: mix(r), g: mix(g), b: mix(b) });
}
function randomColor() {
    const n = Math.floor(Math.random() * 0xffffff);
    return `#${n.toString(16).padStart(6, "0")}`;
}
//# sourceMappingURL=color.js.map