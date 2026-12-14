'use client'

import { useEffect, useRef } from 'react'
import style from './Markdown.module.css'
import attachSwipeToCopy from './swipeToCopy'
import useTheme from '@/contexts/ThemeContext/useTheme'

interface Props {
    children: React.ReactNode
    scrollToHash?: boolean
}

export default function MarkdownEnhancer({ children, scrollToHash = true }: Props) {
    const rootRef = useRef<HTMLDivElement>(null)
    const revealedMermaidRef = useRef<Set<HTMLElement>>(new Set())
    const { mode, theme } = useTheme()

    // Delegated copy-click + swipe-to-copy on touch devices + initial hash scroll
    useEffect(() => {
        const root = rootRef.current
        if (!root) return

        const onClick = (e: MouseEvent) => {
            const target = (e.target as HTMLElement | null)?.closest(`.${style['side-action']}`) as HTMLElement | null
            if (!target || !root.contains(target)) return

            const linkId = target.getAttribute('data-copy-link')
            if (linkId !== null) {
                navigator.clipboard?.writeText(window.location.href.split('#')[0] + '#' + linkId)
            } else if (target.hasAttribute('data-copy-code')) {
                const codeEl = target.parentElement?.children[1] as HTMLElement | undefined
                if (codeEl) {
                    navigator.clipboard?.writeText(codeEl.innerText.trim())
                }
            } else {
                return
            }

            target.classList.add(style.checked)
            setTimeout(() => target.classList.remove(style.checked), 1000)
        }

        root.addEventListener('click', onClick)

        let cleanupSwipe: (() => void) | undefined
        if (window.matchMedia('(hover: none)').matches) {
            cleanupSwipe = attachSwipeToCopy(root, style.container)
        }

        if (scrollToHash && window.location.hash) {
            const id = window.location.hash.substring(1)
            const element = document.getElementById(id)
            if (element) {
                setTimeout(() => {
                    element.scrollIntoView()
                }, 0)
            }
        }

        return () => {
            root.removeEventListener('click', onClick)
            cleanupSwipe?.()
        }
    }, [scrollToHash])

    // Lazily load and render .mermaid blocks only when they approach the viewport,
    // and re-render already-revealed diagrams cleanly when theme mode changes.
    useEffect(() => {
        const root = rootRef.current
        if (!root) return

        const mermaidNodes = Array.from(root.querySelectorAll<HTMLElement>('.mermaid'))
        if (mermaidNodes.length === 0) return

        let cancelled = false

        const renderNodes = async (nodes: HTMLElement[]) => {
            if (nodes.length === 0 || cancelled) return
            const { default: mermaid } = await import('mermaid')
            if (cancelled) return

            for (const node of nodes) {
                const source = node.getAttribute('data-mermaid-code')
                if (source !== null) {
                    node.removeAttribute('data-processed')
                    node.textContent = source
                }
            }

            mermaid.initialize({
                startOnLoad: false,
                theme: 'base',
                themeVariables: {
                    primaryColor: theme[mode].codeBackground,
                    primaryTextColor: theme[mode].text,
                    primaryBorderColor: theme[mode].border,
                    lineColor: theme[mode].text,
                    secondaryColor: theme[mode].background,
                    tertiaryColor: theme[mode].background,
                }
            })

            await mermaid.run({
                nodes,
                suppressErrors: true
            })
        }

        // Re-render any diagrams that were already revealed (e.g. after theme toggle)
        const alreadyRevealed = mermaidNodes.filter((n) => revealedMermaidRef.current.has(n))
        if (alreadyRevealed.length > 0) {
            renderNodes(alreadyRevealed).catch((error) => {
                console.error(error)
            })
        }

        const pendingNodes = mermaidNodes.filter((n) => !revealedMermaidRef.current.has(n))
        if (pendingNodes.length === 0) {
            return () => {
                cancelled = true
            }
        }

        const observer = new IntersectionObserver(
            (entries) => {
                const newlyVisible: HTMLElement[] = []
                for (const entry of entries) {
                    if (entry.isIntersecting) {
                        const target = entry.target as HTMLElement
                        revealedMermaidRef.current.add(target)
                        observer.unobserve(target)
                        newlyVisible.push(target)
                    }
                }
                if (newlyVisible.length > 0) {
                    renderNodes(newlyVisible).catch((error) => {
                        console.error(error)
                    })
                }
            },
            { rootMargin: '600px 0px' }
        )

        for (const node of pendingNodes) {
            observer.observe(node)
        }

        return () => {
            cancelled = true
            observer.disconnect()
        }
    }, [mode, theme])

    return <div ref={rootRef}>{children}</div>
}
