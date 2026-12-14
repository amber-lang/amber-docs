import style from './Markdown.module.css'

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
    })
}

export const COMPLEX_IMAGE_RULE = /^\!\[([^\]]+)\]\{([^}]*)\}\(([^)]+)\)(?:\(([^)]+)\))?/

export default function complexImageParser(execArr?: string[]): string {
    if (!execArr) return ''
    const options = JSON.parse(`{${execArr[2]}}`)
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
