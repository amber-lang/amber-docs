'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import useLocalStorage from '@/hooks/useLocalStorage'
import FullPageRightSidebar from './RightSidebar/FullPageRightSidebar'
import { DocMeta, LAST_SECTION_KEY, SCROLL_OFFSET } from './constants'

interface Props {
    docs: DocMeta[]
}

export default function FullPageTracker({ docs }: Props) {
    const { getItem, setItem } = useLocalStorage()
    const [activeDoc, setActiveDoc] = useState<DocMeta | null>(null)
    const lastSavedPathRef = useRef<string | null>(null)

    const docsByPath = useMemo(() => {
        const map = new Map<string, DocMeta>()
        for (const doc of docs) {
            map.set(doc.path, doc)
        }
        return map
    }, [docs])

    // Single IntersectionObserver for both localStorage tracking and RightSidebar
    useEffect(() => {
        if (docs.length === 0) return

        const observer = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    if (entry.isIntersecting) {
                        const docPath = entry.target.getAttribute('data-doc-path')
                        if (docPath) {
                            if (lastSavedPathRef.current !== docPath) {
                                lastSavedPathRef.current = docPath
                                setItem(LAST_SECTION_KEY, docPath)
                            }
                            const doc = docsByPath.get(docPath)
                            if (doc) {
                                setActiveDoc((prev) => (prev?.path === doc.path ? prev : doc))
                            }
                        }
                        break
                    }
                }
            },
            {
                root: null,
                rootMargin: '-100px 0px -50% 0px',
                threshold: 0
            }
        )

        const docElements = document.querySelectorAll('[data-doc-path]')
        docElements.forEach((el) => observer.observe(el))

        return () => observer.disconnect()
    }, [docs, docsByPath, setItem])

    // Restore hash anchor or last visited section once on mount
    useEffect(() => {
        if (docs.length === 0) return

        const hash = window.location.hash
        if (hash) {
            const id = hash.substring(1)
            const target = document.getElementById(id)
            if (target) {
                target.scrollIntoView({ behavior: 'auto' })
                const rafId = requestAnimationFrame(() => target.scrollIntoView({ behavior: 'auto' }))
                return () => cancelAnimationFrame(rafId)
            }
        }

        const lastSection = getItem(LAST_SECTION_KEY)
        if (!lastSection) return

        const element = document.querySelector(`[data-doc-path="${CSS.escape(lastSection)}"]`)
        if (!element) return

        const scrollToTarget = () => {
            const elementTop = element.getBoundingClientRect().top + window.scrollY
            window.scrollTo({ top: Math.max(elementTop - SCROLL_OFFSET, 0), behavior: 'auto' })
        }

        scrollToTarget()
        // Re-align once after content-visibility lays out the target area
        const rafId = requestAnimationFrame(scrollToTarget)
        return () => cancelAnimationFrame(rafId)
    }, [docs.length, getItem])

    return <FullPageRightSidebar activeDoc={activeDoc} />
}
