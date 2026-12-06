# syntax-highlight-js

Minimal syntax highlighting without dependencies. One ES module of about 250 lines and a small CSS file, a lightweight alternative to Prism for demo pages, documentation and blogs.

## [Demo](https://shaack.com/projekte/syntax-highlight-js/)

## Features

- No dependencies, no build step, plain ES6 module
- Highlights JavaScript/TypeScript, JSON, HTML/XML, CSS/SCSS, PHP, Twig, Python, Bash, YAML, Markdown, SQL, NASM, config files (ini, toml, .env, nginx …) and C-like languages (Java, C, C#, Go, Rust, Swift, Kotlin …)
- Embedded languages, like `<script>` and `<style>` in HTML or PHP in HTML
- Unknown languages fall back to a generic highlighting
- Light and dark mode, follows the system setting by default
- Themable with CSS variables, default themes are Tomorrow and Tomorrow Night
- Extendable with own languages

## Installation

```bash
npm install syntax-highlight-js
```

## Usage

```html
<link rel="stylesheet" href="./node_modules/syntax-highlight-js/src/syntax-highlight.css"/>

<pre><code class="language-js">const answer = 42</code></pre>

<script type="module">
    import {SyntaxHighlight} from "./node_modules/syntax-highlight-js/src/SyntaxHighlight.js"
    SyntaxHighlight.highlightAll()
</script>
```

The language comes from the class `language-xyz` or `lang-xyz` of the `<code>` element. Use `text`, `plain` or `none` for code that should not be highlighted.

## API

```javascript
// highlight a string, returns HTML
SyntaxHighlight.highlight(code, "js")

// highlight one element in place
SyntaxHighlight.highlightElement(element)

// highlight all <code class="language-…"> inside root (default: document)
SyntaxHighlight.highlightAll(root)
```

Each element is highlighted only once, it gets the attribute `data-highlighted="true"`.

## Custom languages

A language is an ordered list of rules `[class, RegExp]`. At each position the first matching rule wins. The class becomes `<span class="hl-class">`.

```javascript
SyntaxHighlight.languages.log = [
    ["comment", /^#.*/m],
    ["keyword", /\b(?:ERROR|WARN)\b/],
    ["number", /\d+/]
]
SyntaxHighlight.aliases.logfile = "log"
```

Instead of a class, a rule can have a function that gets the match and returns HTML. With `SyntaxHighlight.tokenize(code, rules)` such a function can highlight parts of the match with other rules.

## Light and dark mode

By default the colors follow the system setting (`prefers-color-scheme`). To fix the mode, set `data-hl-theme` to `light`, `dark` or `auto` on `<html>`, on a container or on a single `<pre>`. The nearest attribute wins.

```html
<html data-hl-theme="dark">
…
<pre data-hl-theme="light"><code class="language-js">const answer = 42</code></pre>
```

The mode can also be switched at runtime:

```javascript
document.documentElement.dataset.hlTheme = "light"
```

## Theming

The colors are CSS variables on `pre`. Each one uses `light-dark()`, so a theme can define both modes or just one fixed color:

```css
pre:has(> code[class*="language-"]) {
    --hl-bg: light-dark(#fafafa, #282c34);
    --hl-fg: light-dark(#383a42, #abb2bf);
    --hl-comment: light-dark(#a0a1a7, #5c6370);
    --hl-keyword: light-dark(#a626a4, #c678dd);
    --hl-string: light-dark(#50a14f, #98c379);
    --hl-number: light-dark(#986801, #d19a66);
    --hl-function: light-dark(#4078f2, #61afef);
    --hl-class: light-dark(#c18401, #e5c07b);
    --hl-variable: light-dark(#0184bc, #56b6c2);
    --hl-tag: light-dark(#e45649, #e06c75);
}
```

Token classes: `hl-comment`, `hl-string`, `hl-number`, `hl-keyword`, `hl-function`, `hl-class`, `hl-variable`, `hl-property`, `hl-selector`, `hl-tag`, `hl-attr`, `hl-url`, `hl-bold`.

## Tests

```bash
npm test
```

Runs the [Teevi](https://github.com/shaack/teevi) tests headless, or open `test/index.html` in the browser.

## License

MIT, see [LICENSE](LICENSE)
