'use client'

import { useEffect, useRef } from 'react'
import copy from 'copy-to-clipboard'
import style from './Markdown.module.css'
import attachSwipeToCopy from './swipeToCopy'
import useTheme from '@/contexts/ThemeContext/useTheme'

const MAX_MERMAID_RETRIES = 3

interface Props {
    children: React.ReactNode
    scrollToHash?: boolean
}

async function copyTextToClipboard(text: string): Promise<boolean> {
    if (navigator.clipboard?.writeText) {
        try {
            await navigator.clipboard.writeText(text)
            return true
        } catch {
            // Fall back to copy-to-clipboard below
        }
    }
    try {
        return copy(text)
    } catch {
        return false
    }
}

export default function MarkdownEnhancer({ children, scrollToHash = true }: Props) {
    const rootRef = useRef<HTMLDivElement>(null)
    const renderedMermaidRef = useRef<Set<HTMLElement>>(new Set())
    const pendingMermaidRef = useRef<Set<HTMLElement>>(new Set())
    const retryCountRef = useRef<WeakMap<HTMLElement, number>>(new WeakMap())
    const { mode, theme } = useTheme()

    // Delegated copy-click + swipe-to-copy on touch devices + initial hash scroll
    useEffect(() => {
        const root = rootRef.current
        if (!root) return

        const onClick = async (e: MouseEvent) => {
            const target = (e.target as HTMLElement | null)?.closest(`.${style['side-action']}`) as HTMLElement | null
            if (!target || !root.contains(target)) return

            let textToCopy: string | null = null
            const linkId = target.getAttribute('data-copy-link')
            if (linkId !== null) {
                textToCopy = window.location.href.split('#')[0] + '#' + linkId
            } else if (target.hasAttribute('data-copy-code')) {
                const codeEl = target.parentElement?.children[1] as HTMLElement | undefined
                if (codeEl) {
                    textToCopy = codeEl.innerText.trim()
                }
            }

            if (textToCopy === null) return

            const copied = await copyTextToClipboard(textToCopy)
            if (!copied) {
                console.error('Failed to copy text to clipboard')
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
    // keep failed renders eligible for bounded retry, and re-render rendered diagrams on theme changes.
    useEffect(() => {
        const root = rootRef.current
        if (!root) return

        const mermaidNodes = Array.from(root.querySelectorAll<HTMLElement>('.mermaid'))
        if (mermaidNodes.length === 0) return

        let cancelled = false

        const renderNodes = async (nodes: HTMLElement[], activeObserver?: IntersectionObserver) => {
            const eligible = nodes.filter((node) => !pendingMermaidRef.current.has(node))
            if (eligible.length === 0 || cancelled) return

            for (const node of eligible) {
                pendingMermaidRef.current.add(node)
            }

            let succeeded: HTMLElement[] = []
            let failed: HTMLElement[] = eligible
            try {
                const { default: mermaid } = await import('mermaid')
                if (cancelled) return

                for (const node of eligible) {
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

                // Without suppressErrors, mermaid still renders every node but rethrows the first
                // error afterwards, so per-node success is determined by whether an SVG was produced.
                try {
                    await mermaid.run({ nodes: eligible })
                } catch (error) {
                    console.error('Failed to render Mermaid diagram:', error)
                }
                if (cancelled) return

                succeeded = eligible.filter((node) => node.querySelector('svg') !== null)
                failed = eligible.filter((node) => node.querySelector('svg') === null)
            } catch (error) {
                console.error('Failed to load Mermaid:', error)
                if (cancelled) return
            } finally {
                // When cancelled, releasePending() already cleared these and a newer run may own them now
                if (!cancelled) {
                    for (const node of eligible) {
                        pendingMermaidRef.current.delete(node)
                    }
                }
            }

            for (const node of succeeded) {
                renderedMermaidRef.current.add(node)
                retryCountRef.current.delete(node)
                activeObserver?.unobserve(node)
            }
            for (const node of failed) {
                // Leave the source in place so a later attempt starts from clean input
                node.removeAttribute('data-processed')
                renderedMermaidRef.current.delete(node)
                const attempts = (retryCountRef.current.get(node) ?? 0) + 1
                retryCountRef.current.set(node, attempts)
                if (attempts >= MAX_MERMAID_RETRIES) {
                    activeObserver?.unobserve(node)
                }
            }
        }

        // Re-render any diagrams that were already rendered (e.g. after theme toggle)
        const alreadyRendered = mermaidNodes.filter((n) => renderedMermaidRef.current.has(n))
        if (alreadyRendered.length > 0) {
            void renderNodes(alreadyRendered)
        }

        const unrenderedNodes = mermaidNodes.filter(
            (n) => !renderedMermaidRef.current.has(n) && (retryCountRef.current.get(n) ?? 0) < MAX_MERMAID_RETRIES
        )
        // A cancelled run (e.g. theme toggled while mermaid was loading) must not keep its nodes
        // marked as pending, otherwise the next run's observer skips them and never fires again.
        const releasePending = () => {
            cancelled = true
            for (const node of mermaidNodes) {
                pendingMermaidRef.current.delete(node)
            }
        }

        if (unrenderedNodes.length === 0) {
            return releasePending
        }

        const observer = new IntersectionObserver(
            (entries) => {
                const newlyVisible: HTMLElement[] = []
                for (const entry of entries) {
                    if (entry.isIntersecting) {
                        const target = entry.target as HTMLElement
                        if (
                            !renderedMermaidRef.current.has(target) &&
                            !pendingMermaidRef.current.has(target) &&
                            (retryCountRef.current.get(target) ?? 0) < MAX_MERMAID_RETRIES
                        ) {
                            newlyVisible.push(target)
                        }
                    }
                }
                if (newlyVisible.length > 0) {
                    void renderNodes(newlyVisible, observer)
                }
            },
            { rootMargin: '600px 0px' }
        )

        for (const node of unrenderedNodes) {
            observer.observe(node)
        }

        return () => {
            releasePending()
            observer.disconnect()
        }
    }, [mode, theme])

    return <div ref={rootRef}>{children}</div>
}
