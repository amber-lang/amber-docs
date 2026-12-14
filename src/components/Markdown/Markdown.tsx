import style from './Markdown.module.css'
import { renderMarkdown } from './renderMarkdown'
import MarkdownEnhancer from './MarkdownEnhancer'

interface Props {
    content: string
    currentPath: string
    enhance?: boolean
}

export default function Markdown({ content, currentPath, enhance = true }: Props) {
    const html = renderMarkdown(content, currentPath)
    const rendered = (
        <div className={style.markdown} dangerouslySetInnerHTML={{ __html: html }} />
    )

    if (!enhance) {
        return rendered
    }

    return <MarkdownEnhancer>{rendered}</MarkdownEnhancer>
}
