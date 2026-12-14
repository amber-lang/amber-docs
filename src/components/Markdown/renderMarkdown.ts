import { Marked, Renderer } from '@ts-stack/markdown'
import style from './Markdown.module.css'
import hljs from 'highlight.js/lib/core'
import type { LanguageFn } from 'highlight.js'
import bash from 'highlight.js/lib/languages/bash'
import c from 'highlight.js/lib/languages/c'
import diff from 'highlight.js/lib/languages/diff'
import javascript from 'highlight.js/lib/languages/javascript'
import json from 'highlight.js/lib/languages/json'
import markdownLang from 'highlight.js/lib/languages/markdown'
import nix from 'highlight.js/lib/languages/nix'
import python from 'highlight.js/lib/languages/python'
import rust from 'highlight.js/lib/languages/rust'
import shell from 'highlight.js/lib/languages/shell'
import typescript from 'highlight.js/lib/languages/typescript'
import yaml from 'highlight.js/lib/languages/yaml'
import amber from './amber'
import complexImageParser, { COMPLEX_IMAGE_RULE, setComplexImageContext } from './complexImage'
import { detailsBlockParser, DETAILS_BLOCK_RULE } from './detailsBlock'
import { generateUrl, getLocation, slugify } from '@/utils/urls'
import path from 'path'

hljs.registerLanguage('amber', amber as LanguageFn)
hljs.registerAliases(['ab'], { languageName: 'amber' })
hljs.registerLanguage('bash', bash)
hljs.registerAliases(['sh'], { languageName: 'bash' })
hljs.registerLanguage('c', c)
hljs.registerLanguage('diff', diff)
hljs.registerLanguage('javascript', javascript)
hljs.registerAliases(['js'], { languageName: 'javascript' })
hljs.registerLanguage('json', json)
hljs.registerLanguage('markdown', markdownLang)
hljs.registerAliases(['md'], { languageName: 'markdown' })
hljs.registerLanguage('nix', nix)
hljs.registerLanguage('python', python)
hljs.registerAliases(['py'], { languageName: 'python' })
hljs.registerLanguage('rust', rust)
hljs.registerAliases(['rs'], { languageName: 'rust' })
hljs.registerLanguage('shell', shell)
hljs.registerLanguage('typescript', typescript)
hljs.registerAliases(['ts'], { languageName: 'typescript' })
hljs.registerLanguage('yaml', yaml)
hljs.registerAliases(['yml'], { languageName: 'yaml' })

// Register block rules once at module level
Marked.setBlockRule(DETAILS_BLOCK_RULE, detailsBlockParser)
Marked.setBlockRule(COMPLEX_IMAGE_RULE, complexImageParser)

const escapeHtml = (text: string) =>
    text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')

const escapeHtmlAttr = (text: string) =>
    escapeHtml(text).replace(/"/g, '&quot;')

const getHrefWithVersion = (href: string, currentPath: string) => {
    const params = currentPath.replace(/^\//, '').split('/')
    const location = getLocation(params)
    return path.join('/', generateUrl(location.version, href))
}

const handleWarning = (text: string): string | null => {
    const warningText = 'WARNING:'
    const isWarning = text.replace('<p>', '').startsWith(warningText)
    if (!isWarning) return null
    const img = `<img src="/internal/warning.svg" class="${style.icon}" loading="lazy" decoding="async" />`
    const result = img + text.replace(warningText, '')
    return `<blockquote class="${style.warning}">${result}</blockquote>`
}

const handleDetails = (text: string): string | null => {
    const detailsText = 'DETAILS:'
    const isDetails = text.replace('<p>', '').startsWith(detailsText)
    if (!isDetails) return null
    const img = `<img src="/internal/details.svg" class="${style.icon}" loading="lazy" decoding="async" />`
    const result = img + text.replace(detailsText, '')
    return `<blockquote class="${style.details}">${result}</blockquote>`
}

const handleLogos = (text: string): string => {
    return text.replace(
        /\bLOGO:([a-z]+)\b/g,
        `<img src="/logos/$1.png" class="${style.logo}" loading="lazy" decoding="async" />`
    )
}

function createMarkdownRenderer(currentPath: string) {
    class MarkdownRenderer extends Renderer {
        heading(text: string, level: number, raw: string): string {
            const id = slugify(raw)
            return `<div class="${style.container}"><div class="${style['side-action']} ${style.link}" data-copy-link="${id}"></div><h${level} id="${id}">${text}</h${level}></div>`
        }

        codespan(text: string): string {
            return `<code class="${style.inline}">${text}</code>`
        }

        blockquote(text: string): string {
            const fallback = `<blockquote class="${style.quote}">${text}</blockquote>`
            return handleWarning(text) ?? handleDetails(text) ?? fallback
        }

        table(header: string, body: string): string {
            body = handleLogos(body)
            return `
                <div class="${style['table-wrapper']}">
                    <table>
                        <thead>${header}</thead>
                        <tbody>${body}</tbody>
                    </table>
                </div>
            `.replace(/\s+/, ' ')
        }

        image(href: string, title: string, text: string): string {
            return `<img src="${href}" alt="${text}"${title ? ` title="${title}"` : ''} loading="lazy" decoding="async" />`
        }

        code(rawCode: string, lang: string, escaped: boolean) {
            let code = rawCode.trim()

            if (lang === 'mermaid') {
                return `<div class="mermaid ${style.mermaid}" data-mermaid-code="${escapeHtmlAttr(code)}">${escapeHtml(code)}</div>`
            }

            if (this.options.highlight) {
                const out = this.options.highlight(code, lang)
                if (out != null && out !== code) {
                    escaped = true
                    code = out
                }
            }
            const escapedCode = escaped ? code : this.options.escape?.(code, true)
            return `<div class="${style.container}"><div class="${style['side-action']} ${style.copy}" data-copy-code></div><pre><code class="${style.block}">${escapedCode}</code></pre></div>`
        }

        link(href: string, title: string, text: string): string {
            const assetRegex = /\/(internal|images)/
            if (href.startsWith('http') || assetRegex.test(currentPath)) {
                return `<a href="${href}"${title ? ` title="${title}"` : ''}>${text}</a>`
            }
            return `<a href="${getHrefWithVersion(href, currentPath)}"${title ? ` title="${title}"` : ''}>${text}</a>`
        }
    }
    return new MarkdownRenderer()
}

export function renderMarkdown(content: string, currentPath: string): string {
    setComplexImageContext(currentPath)
    try {
        Marked.setOptions({
            renderer: createMarkdownRenderer(currentPath),
            breaks: true,
            gfm: true,
            highlight(code: string, lang?: string) {
                if (!lang || !hljs.getLanguage(lang)) return code
                return hljs.highlight(code, { language: lang }).value
            }
        })
        return Marked.parse(content)
    } finally {
        setComplexImageContext('')
    }
}
