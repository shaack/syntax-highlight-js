# syntax-highlight-js

Minimal syntax highlighting without dependencies. One ES module of about 250 lines and a small CSS file, a lightweight alternative to Prism for demo pages, documentation and blogs.

## [Demo](https://shaack.com/projekte/syntax-highlight-js/)

## Features

- No dependencies, no build step, plain ES6 module
- Highlights JavaScript/TypeScript, JSON, HTML/XML, CSS/SCSS, PHP, Twig, Python, Bash, YAML, Markdown, SQL, NASM, config files (ini, toml, .env, nginx …) and C-like languages (Java, C, C#, Go, Rust, Swift, Kotlin …)
- Embedded languages, like `<script>` and `<style>` in HTML or PHP in HTML
- Unknown languages fall back to a generic highlighting
- Themable with CSS variables, default theme is Tomorrow Night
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

## Theming

Override the CSS variables on `pre`:

```css
pre:has(> code[class*="language-"]) {
    --hl-bg: #fafafa;
    --hl-fg: #383a42;
    --hl-comment: #a0a1a7;
    --hl-keyword: #a626a4;
    --hl-string: #50a14f;
    --hl-number: #986801;
    --hl-function: #4078f2;
    --hl-class: #c18401;
    --hl-variable: #0184bc;
    --hl-tag: #e45649;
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
