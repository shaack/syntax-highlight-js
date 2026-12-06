/**
 * Author and copyright: Stefan Haack (https://shaack.com)
 * Repository: https://github.com/shaack/syntax-highlight-js
 * License: MIT, see file 'LICENSE'
 */
import {describe, it, assert} from "../node_modules/teevi/src/teevi.js"
import {SyntaxHighlight} from "../src/SyntaxHighlight.js"

const hl = (code, lang) => SyntaxHighlight.highlight(code, lang)
const has = (html, cls, text) => html.includes('<span class="hl-' + cls + '">' + text + "</span>")

describe("SyntaxHighlight.highlight", () => {
    it("escapes HTML in plain text", () => {
        assert.equal(hl("a < b && c > d", "text"), "a &lt; b &amp;&amp; c &gt; d")
    })
    it("treats null and undefined language as generic", () => {
        assert.true(has(hl("return 1", null), "keyword", "return"))
        assert.true(has(hl("return 1"), "keyword", "return"))
    })
    it("keeps the text content unchanged", () => {
        const code = 'const a = "x<y>" // c\nfunction f() { return `t` }'
        const div = document.createElement("div")
        div.innerHTML = hl(code, "js")
        assert.equal(div.textContent, code)
    })
    it("highlights JavaScript tokens", () => {
        const html = hl('const x = foo("bar", 42) // note', "js")
        assert.true(has(html, "keyword", "const"))
        assert.true(has(html, "function", "foo"))
        assert.true(has(html, "string", "&quot;bar&quot;") || has(html, "string", '"bar"'))
        assert.true(has(html, "number", "42"))
        assert.true(has(html, "comment", "// note"))
    })
    it("resolves aliases", () => {
        assert.equal(hl("let a", "javascript"), hl("let a", "js"))
        assert.equal(hl("a: 1", "yml"), hl("a: 1", "yaml"))
        assert.equal(hl("echo hi", "SH"), hl("echo hi", "bash"))
    })
    it("does not match keywords inside words", () => {
        assert.false(hl("constant", "js").includes("hl-keyword"))
    })
    it("highlights JSON properties", () => {
        const html = hl('{"name": "value", "ok": true}', "json")
        assert.true(has(html, "property", '"name"'))
        assert.true(has(html, "string", '"value"'))
        assert.true(has(html, "keyword", "true"))
    })
    it("highlights HTML tags and attributes", () => {
        const html = hl('<input type="number"/>', "html")
        assert.true(has(html, "tag", "&lt;input"))
        assert.true(has(html, "attr", "type"))
        assert.true(has(html, "string", '"number"'))
    })
    it("highlights JavaScript embedded in HTML", () => {
        const html = hl("<script>const a = 1</script>", "html")
        assert.true(has(html, "keyword", "const"))
        assert.true(has(html, "tag", "&lt;/script"))
    })
    it("highlights CSS", () => {
        const html = hl(".a { color: #fff; }", "css")
        assert.true(has(html, "selector", ".a"))
        assert.true(has(html, "property", "color"))
        assert.true(has(html, "number", "#fff"))
    })
    it("highlights PHP variables", () => {
        assert.true(has(hl("<?php echo $name;", "php"), "variable", "$name"))
    })
    it("highlights bash commands and options", () => {
        const html = hl("npm install --save-dev teevi", "bash")
        assert.true(has(html, "function", "npm"))
        assert.true(has(html, "attr", "--save-dev"))
    })
})

describe("SyntaxHighlight custom languages", () => {
    it("accepts a registered language", () => {
        SyntaxHighlight.languages.ini2 = [["keyword", /^\[.*\]$/m]]
        assert.true(has(hl("[section]", "ini2"), "keyword", "[section]"))
        delete SyntaxHighlight.languages.ini2
    })
    it("supports function rules via tokenize", () => {
        const html = SyntaxHighlight.tokenize("a+1", [[(m) => "<b>" + m[0] + "</b>", /\d/]])
        assert.equal(html, "a+<b>1</b>")
    })
})

describe("SyntaxHighlight DOM", () => {
    const fixture = document.getElementById("fixture")

    it("highlights all code elements with a language class", () => {
        fixture.innerHTML = '<pre><code class="language-js">let a = 1</code></pre><pre><code>let b</code></pre>'
        SyntaxHighlight.highlightAll(fixture)
        const [first, second] = fixture.querySelectorAll("code")
        assert.true(first.innerHTML.includes("hl-keyword"))
        assert.equal(first.dataset.highlighted, "true")
        assert.equal(second.innerHTML, "let b")
    })
    it("supports the lang- prefix", () => {
        fixture.innerHTML = '<code class="lang-js">let a</code>'
        SyntaxHighlight.highlightAll(fixture)
        assert.true(fixture.querySelector("code").innerHTML.includes("hl-keyword"))
    })
    it("does not highlight an element twice", () => {
        fixture.innerHTML = '<code class="language-js">let a</code>'
        const code = fixture.querySelector("code")
        SyntaxHighlight.highlightElement(code)
        const once = code.innerHTML
        SyntaxHighlight.highlightElement(code)
        assert.equal(code.innerHTML, once)
    })
})
