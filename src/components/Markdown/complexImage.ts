import style from './Markdown.module.css'

let activeRenderPath = ''

export function setComplexImageContext(currentPath: string) {
    activeRenderPath = currentPath
}

function escapeHtml(text: string): string {
    return text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
}

function getStyles(options: { [key: string]: string | number }) {
    return Object.keys(options).map(option => {
        switch (option) {
            case 'width': return `width: ${typeof options[option] === 'number' ? options[option] + 'px' : options[option]}`
            case 'height': return `height: ${typeof options[option] === 'number' ? options[option] + 'px' : options[option]}`
            case 'align': return (() => {
                switch (options[option]) {
                    case 'left': return 'margin-right: auto'
                    case 'center': return 'margin: 0 auto'
                    case 'right': return 'margin-left: auto'
                }
            })()
        }
    }).filter(Boolean)
}

export const COMPLEX_IMAGE_RULE = /^\!\[([^\]]+)\]\{([^}]*)\}\(([^)]+)\)(?:\(([^)]+)\))?/

export default function complexImageParser(execArr?: string[]): string {
    if (!execArr) return ''

    let options: Record<string, string | number>
    try {
        const parsed = JSON.parse(`{${execArr[2]}}`)
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
            throw new Error('Complex image options must be a JSON object')
        }
        options = parsed as Record<string, string | number>
    } catch (error) {
        const location = activeRenderPath || 'unknown chapter'
        console.error(`Invalid complex image options in ${location}: "{${execArr[2]}}"`, error)
        return `<p>${escapeHtml(execArr[0])}</p>`
    }

    const styles = getStyles(options)

    if (execArr[4]) {
        return `<div class="${[style.container, style['light-dark']].join(' ')}">
            <img src="${execArr[3]}" alt="${execArr[1]}" class="${style.image}" style="${styles.join(';')}" loading="lazy" decoding="async"/>
            <img src="${execArr[4]}" alt="${execArr[1]}" class="${style.image}" style="${styles.join(';')}" loading="lazy" decoding="async"/>
        </div>`
    }
    return `<div class="${style.container}">
        <img src="${execArr[3]}" alt="${execArr[1]}" class="${style.image}" style="${styles.join(';')}" loading="lazy" decoding="async"/>
    </div>`
}
