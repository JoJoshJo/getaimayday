# AIMayday brand: the lighthouse

A light that keeps guiding you when everything else is dark. The app keeps working when the internet is down.

## Files

| File | Use |
|---|---|
| `lighthouse.svg` | Full mark, light theme (64 grid). 32 px and up. |
| `lighthouse-dark.svg` | Full mark, dark theme. |
| `lighthouse-small.svg`, `lighthouse-small-dark.svg` | Small mark (32 grid), no band. For 17 to 32 px, such as the 32 px favicon. |
| `lighthouse-16.svg`, `lighthouse-16-dark.svg` | Pixel mark (16 grid, whole pixels), no band. Only at 16 px. |
| `favicon.svg` | Small mark that switches to the dark colours with `prefers-color-scheme`. Copied to `public/`. |
| `og.html` | The 1200×630 share image (`public/og/og-en.png`, `og-fr.png`), a Chrome screenshot of this page at `#en` and `#fr`. |

The interface draws the mark from `src/ui/Logo.tsx` (same shapes), coloured by the theme tokens.
`npm run brand` rebuilds the icons in `public/` from these files: favicon.ico (16 + 32), favicon-32x32.png,
apple-touch-icon-180x180.png, pwa-192x192.png, pwa-512x512.png and maskable-icon-512x512.png (mark inside the 80% safe zone).

## Colours

| Part | Light | Dark |
|---|---|---|
| Tower and base | `#2f6b69` teal | `#a8c9c8` powder blue |
| Roof and gallery | `#14181b` | `#f2f4f4` |
| Band | `#ffffff` (the page) | `#121416` (the page) |
| Lamp and beams | `#a8c9c8` powder blue | `#e3efee` light teal |
| Wordmark | "AI" `#2f6b69`, "Mayday" `#14181b` | "AI" `#a8c9c8`, "Mayday" `#f2f4f4` |

Wordmark font: Google Sans Flex, bold, roundness 100.

## Rules

- **Minimum size:** full mark 32 px. Below that, use the small mark; at 16 px, the pixel mark.
- **Do not recolour in orange.** Racing orange `#f45b0b` is for danger only ("Something's wrong", Avoid, the attack warning).
- Flat shapes only: no gradients, glows, shadows or outlines.
- Keep the mark upright and in these colours; on a photo or a coloured background, put it on a white tile.
