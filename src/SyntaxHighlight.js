/**
 * Author and copyright: Stefan Haack (https://shaack.com)
 * Repository: https://github.com/shaack/syntax-highlight-js
 * License: MIT, see file 'LICENSE'
 *
 * Minimal syntax highlighting without dependencies.
 *
 * Tokens are rendered as <span class="hl-…">: comment, string, number, keyword,
 * function, class, variable, property, selector, tag, attr, url, bold.
 * Colors come from syntax-highlight.css.
 */

const esc = (s) => s.replace(/[&<>]/g, (c) => ({"&": "&amp;", "<": "&lt;", ">": "&gt;"})[c])
const span = (cls, text) => text ? '<span class="hl-' + cls + '">' + esc(text) + "</span>" : ""
const words = (list, flags = "") => new RegExp("\\b(?:" + list.trim().split(/\s+/).join("|") + ")\\b", flags)

// A language is an ordered list of rules [class or function(match), RegExp].
// At each position the first matching rule wins, otherwise a word or a single
// character passes through as plain text.
function tokenize(code, rules) {
    const compiled = rules.map(([cls, re]) => [cls, new RegExp(re.source, re.flags.replace("g", "") + "y")])
    const plainRe = /\w+|[\s\S]/y
    let out = "", plain = "", i = 0
    outer: while (i < code.length) {
        for (const [cls, re] of compiled) {
            re.lastIndex = i
            const m = re.exec(code)
            if (m && m[0].length) {
                out += esc(plain)
                plain = ""
                out += typeof cls === "function" ? cls(m) : span(cls, m[0])
                i += m[0].length
                continue outer
            }
        }
        plainRe.lastIndex = i
        const p = plainRe.exec(code)[0]
        plain += p
        i += p.length
    }
    return out + esc(plain)
}

// shared rules
const SLASH_COMMENT = ["comment", /\/\/.*|\/\*[\s\S]*?\*\//]
const HASH_COMMENT = ["comment", /(?<=^|\s)#.*/m]
const STRING = ["string", /"(?:\\.|[^\\"\n])*"|'(?:\\.|[^\\'\n])*'/]
const BACKTICK = ["string", /`(?:\\[\s\S]|[^\\`])*`/]
const NUMBER = ["number", /\b(?:0x[\da-f]+|\d[\d_]*(?:\.\d+)?(?:e[+-]?\d+)?)\b/i]
const FUNCTION = ["function", /[A-Za-z_$][\w$]*(?=\s*\()/]
const CLASS = ["class", /\b[A-Z]\w*\b/]

const JS_KEYWORDS = words(`abstract as async await break case catch class const continue debugger declare default
    delete do else enum export extends false finally for from function get if implements import in instanceof
    interface let new null of private protected public readonly return set static super switch this throw true
    try type typeof undefined var void while with yield`)
const CLIKE_KEYWORDS = words(`abstract assert auto bool boolean break byte case catch char class const continue
    default defer delete do double else enum extends extern false final finally float fn for func go if impl
    implements import in instanceof int interface let long match mod mut namespace new nil null override package
    private protected pub public return self short signed sizeof static struct super switch synchronized template
    this throw throws trait true try type typedef union unsigned use using val var virtual void volatile when
    where while`)

const L = {}

L.js = [SLASH_COMMENT, STRING, BACKTICK, ["keyword", JS_KEYWORDS], NUMBER, FUNCTION, CLASS]

L.json = [
    ["property", /"(?:\\.|[^\\"\n])*"(?=\s*:)/], STRING,
    ["keyword", /\b(?:true|false|null)\b/], NUMBER
]

L.clike = [
    SLASH_COMMENT, ["keyword", /^\s*#\s*\w+/m], ["function", /@\w+/], STRING, BACKTICK,
    ["keyword", CLIKE_KEYWORDS], NUMBER, FUNCTION, CLASS
]

L.python = [
    HASH_COMMENT, ["string", /[rbfu]?(?:"""[\s\S]*?"""|'''[\s\S]*?''')/i], STRING, ["function", /@[\w.]+/],
    ["keyword", words(`and as assert async await break class continue def del elif else except False finally
        for from global if import in is lambda None nonlocal not or pass raise return self True try while
        with yield`)],
    NUMBER, FUNCTION, CLASS
]

L.php = [
    ["tag", /<\?(?:php|=)?|\?>/], SLASH_COMMENT, HASH_COMMENT, STRING,
    ["variable", /\$\w+/],
    ["keyword", words(`abstract and array as break callable case catch class clone const continue declare
        default do echo else elseif empty enddeclare endfor endforeach endif endswitch endwhile enum extends
        false final finally fn for foreach function global goto if implements include include_once instanceof
        insteadof interface isset list match namespace new null or parent print private protected public
        readonly require require_once return self static switch throw trait true try unset use var while xor
        yield`, "i")],
    NUMBER, FUNCTION, CLASS
]

L.css = [
    ["comment", /\/\*[\s\S]*?\*\//], STRING,
    ["keyword", /@[\w-]+/],
    ["selector", /(?<=(?:^|[{};])\s*)[^{};@\s][^{};]*?(?=\s*\{)/m],
    ["property", /(?<=(?:^|[{;])\s*)-*[\w-]+(?=\s*:)/m],
    ["variable", /\$[\w-]+|--[\w-]+/],
    ["number", /#[\da-f]{3,8}\b|-?(?:\d*\.)?\d+(?:[a-z]+|%)?/i],
    ["keyword", /!important/], FUNCTION
]
L.scss = [SLASH_COMMENT, ...L.css]

L.bash = [
    HASH_COMMENT, STRING,
    ["comment", /^\s*\$(?=\s)/m],
    ["variable", /\$\{[^}\n]*\}|\$[\w@#?*!$]+|(?<=^\s*(?:export\s+)?)\w+(?==)/m],
    ["keyword", words(`alias break case continue declare do done elif else esac exit export fi for function if
        in local readonly return select source then unset until while`)],
    ["function", /(?<=(?:^\s*\$?|[|;&]|\$\()\s*)[A-Za-z_.\/~][\w.\/~-]*/m],
    ["attr", /(?<=\s)--?[\w-]+/], NUMBER
]

L.yaml = [
    HASH_COMMENT,
    ["property", /(?:"[^"\n]*"|'[^'\n]*'|[^\s#:"'-][^\n:#]*?)(?=\s*:(?:\s|$))/m],
    ["keyword", /^(?:---|\.\.\.)$/m], STRING,
    ["keyword", /\b(?:true|false|null|yes|no|on|off)\b|~/i],
    ["variable", /[&*][\w-]+/], NUMBER
]

L.markdown = [
    ["keyword", /^#{1,6}\s.*$/m],
    ["string", /^(`{3,}|~{3,})[\s\S]*?^\1|`[^`\n]+`/m],
    ["comment", /^\s*>.*$|<!--[\s\S]*?-->/m],
    ["keyword", /^\s*(?:[-*+]|\d+\.)(?=\s)|^(?:-{3,}|\*{3,})$/m],
    ["bold", /\*\*[^*\n]+\*\*|__[^_\n]+__/],
    ["url", /!?\[[^\]\n]*\]\([^)\n]*\)|<https?:\/\/[^>\s]+>/]
]

L.sql = [
    ["comment", /--.*|\/\*[\s\S]*?\*\//], STRING, ["variable", /`[^`\n]*`/],
    ["keyword", words(`add all alter and as asc auto_increment begin between bigint boolean by case char check
        column commit constraint create database date datetime decimal default delete desc distinct drop else
        end exists foreign from full grant group having if in index inner insert int integer into is join key
        left like limit not null offset on or order outer primary references replace right rollback select set
        table text then timestamp truncate union unique update values varchar view when where with`, "i")],
    NUMBER, FUNCTION
]

L.nasm = [
    ["comment", /;.*/], STRING,
    ["class", /^\s*[\w.$]+:/m],
    ["keyword", /(?<=^\s*(?:[\w.$]+:\s*)?)[a-z]+\b/im],
    ["variable", /\b(?:[re]?[abcd]x|[abcd][hl]|[re]?(?:si|di|sp|bp|ip)|r\d+[dwb]?|[cdefgs]s)\b/i],
    ["number", /\b(?:0x[\da-f]+|[\da-f]+h|\d+)\b/i]
]

L.conf = [
    ["comment", /^\s*[#;].*/m], ["keyword", /^\s*\[.*\]|^!/m],
    ["property", /^\s*[\w.-]+(?=\s*[=:])/m], STRING, NUMBER
]

L.generic = [
    SLASH_COMMENT, HASH_COMMENT, STRING, BACKTICK, ["keyword", CLIKE_KEYWORDS], NUMBER, FUNCTION, CLASS
]

// markup with embedded languages
const TAG = [["tag", /<\/?[\w:.-]+|\/?>/], ["attr", /[^\s=>\/"']+(?=\s*=)/], STRING]
const tag = (text) => tokenize(text, TAG)

function markup(embedded = []) {
    return [
        ...embedded,
        ["comment", /<!--[\s\S]*?-->|<!DOCTYPE[^>]*>|<!\[CDATA\[[\s\S]*?\]\]>/i],
        [(m) => tag(m[1]) + SyntaxHighlight.highlight(m[3], m[2].toLowerCase() === "script" ? "js" : "css"),
            /(<(script|style)\b[^>]*>)([\s\S]*?)(?=<\/\2>)/i],
        [(m) => tag(m[0]), /<\/?[\w:.-]+(?:\s+[^\s=>\/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*\s*\/?>/],
        ["keyword", /&[#\w]+;/]
    ]
}

L.html = markup()
L.phtml = markup([[(m) => span("tag", m[1]) + tokenize(m[2], L.php) + span("tag", m[3]),
    /(<\?(?:php|=)?)([\s\S]*?)(\?>|$(?![\s\S]))/]])
const TWIG_EXPR = [
    STRING, NUMBER,
    ["keyword", words(`and apply as autoescape block do else elseif embed endapply endautoescape endblock endembed
        endfor endif endmacro endset endverbatim endwith extends false for from if import in include is macro
        not null only or set true use verbatim with`)],
    ["function", /(?<=\|\s*)\w+|\w+(?=\s*\()/]
]
L.twig = markup([
    ["comment", /\{#[\s\S]*?#\}/],
    [(m) => span("tag", m[1]) + tokenize(m[2], TWIG_EXPR) + span("tag", m[3]), /(\{[{%]-?)([\s\S]*?)(-?[}%]\})/]
])

const ALIASES = {
    javascript: "js", mjs: "js", cjs: "js", jsx: "js", ts: "js", typescript: "js", tsx: "js",
    xml: "html", svg: "html", markup: "html", vue: "html", "php+html": "phtml",
    jinja: "twig", nunjucks: "twig", njk: "twig", blade: "phtml",
    sass: "scss", less: "scss",
    sh: "bash", shell: "bash", zsh: "bash", console: "bash", shellsession: "bash", dockerfile: "bash",
    yml: "yaml", md: "markdown", asm: "nasm", py: "python",
    java: "clike", c: "clike", cpp: "clike", "c++": "clike", h: "clike", cs: "clike", csharp: "clike",
    go: "clike", rust: "clike", rs: "clike", swift: "clike", kotlin: "clike", kt: "clike", dart: "clike",
    gitignore: "conf", ini: "conf", toml: "conf", env: "conf", properties: "conf", apacheconf: "conf",
    htaccess: "conf", nginx: "conf", editorconfig: "conf"
}
const PLAIN = ["text", "plain", "plaintext", "txt", "none", "output"]

export class SyntaxHighlight {

    /** Language definitions by name. Add your own: `SyntaxHighlight.languages.foo = [[cls, regexp], …]` */
    static languages = L

    /** Alternative names, mapped to a key of `languages`. */
    static aliases = ALIASES

    /**
     * Returns the highlighted HTML for `code`. Unknown languages fall back to a generic
     * C-like highlighting, "text", "plain" and "none" only escape the code.
     */
    static highlight(code, lang) {
        lang = (lang || "").toLowerCase()
        if (PLAIN.includes(lang)) {
            return esc(code)
        }
        return tokenize(code, L[ALIASES[lang] || lang] || L.generic)
    }

    /** Highlights one element in place, the language comes from its class `language-xyz` or `lang-xyz`. */
    static highlightElement(element) {
        if (element.dataset.highlighted) {
            return
        }
        const match = element.className.match(/\blang(?:uage)?-(\S+)/)
        element.innerHTML = SyntaxHighlight.highlight(element.textContent, match ? match[1] : "")
        element.dataset.highlighted = "true"
    }

    /** Highlights every `<code class="language-…">` (or `lang-…`) inside `root`. */
    static highlightAll(root = document) {
        root.querySelectorAll('code[class*="language-"], code[class*="lang-"]')
            .forEach((element) => SyntaxHighlight.highlightElement(element))
    }

    /** Tokenizes `code` with a list of rules, for building custom languages. */
    static tokenize(code, rules) {
        return tokenize(code, rules)
    }
}
