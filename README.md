# Bagger Flow

Ten dark palettes and thirteen theme choices for VS Code, with Tailwind-inspired colors for syntax, the workbench, Git changes and the integrated terminal.

[Compare palettes in the playground](https://bagger-flow.vercel.app/) or [inspect the colors](https://bagger-flow.vercel.app/#inspector).

Open **Preferences → Color Theme** and type **Bagger Flow**. Choose **Bagger Flow** for the default Navy (Darker) palette.

![Ten Bagger Flow palettes showing the same React component](./screenshots/themes.png)

## Choose a palette

| Theme | Editor | Highlights |
| --- | --- | --- |
| Bagger Flow Dark: Navy | `#1d2532` | Blue declarations, violet keywords, cyan functions and green strings |
| Weaponized 115 | `#25282c` | Charcoal with electric green and lime |
| Cherry Rose | `#31232d` | Wine with rose, peach and ice blue |
| Mint Teal | `#193132` | Sea green with mint, gold and aqua |
| Lights Out Blue | `#131f30` | Deep blue with cool blue keywords and turquoise calls |
| Lights Out Violet | `#211c33` | Deep violet with lilac and pink |
| Petrol Blue | `#1b3444` | Ocean blue with cyan, mint and honey |
| Amber Dusk | `#322b27` | Warm brown with apricot and amber |
| Orchid | `#352942` | Plum with pink, gold and turquoise |
| Slate | `#303947` | The lightest background, with softer blues and greens |

## Editions

**Navy (Darker)** keeps the original Navy syntax on a near-black blue editor (`#0c121c`). The Explorer is a little lighter (`#111925`) and the terminal and inactive tabs are darker (`#080d15`). Choose **Bagger Flow** for this darker edition or **Bagger Flow Dark: Navy** for the original. If you selected **Bagger Flow Dark: Navy (Darker)** in 1.1.0, select **Bagger Flow** after updating.

**Weaponized 115** and **Lights Out Blue** each come in two editions. Choose **Classic** for a darker Explorer or **New Gen** for a lighter sidebar and Activity Bar. Both editions share the same syntax colors and editor background.

Existing settings for these two palettes select Classic. Switch editions with **Preferences → Color Theme**.

![Navy and Navy (Darker), followed by Classic and New Gen for Weaponized 115 and Lights Out Blue](./screenshots/sidebar.png)

All themes include TextMate rules and semantic token colors. The preview uses VS Code's TSX grammar. Language extensions can add semantic highlighting.

Version 1.1 adds dedicated styling for inline suggestions, inlay hints, merge conflicts, standalone patches and log levels. Selected rows in autocomplete menus use a stronger fill and outline.

## Installation

Search for **Bagger Flow** in Extensions or open the [Visual Studio Marketplace](https://marketplace.visualstudio.com/items?itemName=kikogoncalves.bagger-flow) or [Open VSX](https://open-vsx.org/extension/kikogoncalves/bagger-flow).

## Development

See the [theme guide](./docs/themes.md) for palette editing, tests and side-by-side previews. See the [changelog](./CHANGELOG.md) for release history.

Inspired by [Tailwind Moon](https://github.com/luciascarlet/tailwind-moon-vscode/tree/main/themes) and [GitHub Dark Mode](https://github.com/markusylisiurunen/github-dark-mode). Made by [Kiko Gonçalves](https://kikogoncalves.com).
