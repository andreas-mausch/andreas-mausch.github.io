11ty project for my [website](https://andreas-mausch.de/).

Based on [eleventy-sample](https://github.com/andreas-mausch/eleventy-sample).

# Development

## Requirements

- A current Node.js LTS release.
- npm and Chromium/Chrome for Mermaid rendering.

## Install dependencies

```bash
npm install
```

## Use an installed Chromium for Mermaid

Mermaid CLI uses Puppeteer to render diagrams during development and production builds.
To use an existing Chromium installation instead of downloading Chrome, set
`PUPPETEER_EXECUTABLE_PATH` locally. In Fish, with `chromium` available on `PATH`:

```fish
set -Ux PUPPETEER_EXECUTABLE_PATH (command -v chromium)
```

This exported universal variable persists across Fish sessions and applies to all
projects launched from Fish. The browser path is not stored in the repository.

## Run local development server

```bash
npm run dev
```

The development server uses incremental builds. Restart it after adding new
assets alongside posts so their passthrough-copy paths are registered.

## Production build

```bash
npm run build
```

## Linting

```bash
npm run lint
```

## Type checking (via tsc)

```bash
npm run check:types
```

## Check for broken links

Run `build` first.

```bash
npm run check:links
```

## Generate Icon Font

This project uses [iconism](https://github.com/orcunsaltik/iconism) to strip down fontawesomes
big icon library.

It runs automatically with the eleventy build, but you can also call it manually:

```bash
npm run generate:font
```

Tool for checking the file:

```bash
ttx -t cmap -o - ./_site/styles/icons/icons.ttf
ttx -t cmap -o - ./node_modules/@fortawesome/fontawesome-free/webfonts/fa-solid-900.ttf
font-manager ./_site/styles/icons/icons.ttf
```

### Add new icon

Find codepoint by name:

Open `./node_modules/@fortawesome/fontawesome-free/scss/_variables.scss` and search for the name of the icon, for example for *copy*:

```
$fa-var-copy: \f0c5;
```

Then, add an entry to `./icon-font.json`:

```json
  {
    "name": "copy",
    "unicode": "\uf0c5",
    "path": "./node_modules/@fortawesome/fontawesome-free/svgs/solid/copy.svg"
  }
```

Last, use your icon in the HTML:

```html
<i class="icon icon-copy"></i>
```

## Navigation

To add a navigation page, add a front matter key `navigationWeight` to the page.
It will automatically show up in the navigation.
The navigation is sorted by the weights.

## Pre-commit hook

Linting and type checking is also done by the npm package `pre-commit`.
It does this checks when a git commit is triggered.

You can bypass the checks by passing `--no-verify` to git commit.
See [here](https://github.com/observing/pre-commit).

## Update base

```bash
git remote add base git@github.com:andreas-mausch/eleventy-sample.git
git remote -v
git fetch base
git branch -a
git merge base/main
```
