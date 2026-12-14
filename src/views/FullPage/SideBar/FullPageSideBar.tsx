'use client'

import React, { useMemo } from 'react'
import { Island } from '@/components/Island'
import { Text } from '@/components/Text'
import style from './FullPageSideBar.module.css'
import useSidebar from '@/contexts/DocumentContext/useSidebar'
import { DocMeta, SCROLL_OFFSET } from '../constants'

interface Props {
    docs: DocMeta[]
    isFixed?: boolean
}

function scrollToElement(element: Element | null) {
    if (!element) return
    const align = () => {
        const elementTop = element.getBoundingClientRect().top + window.scrollY
        window.scrollTo({ top: Math.max(elementTop - SCROLL_OFFSET, 0), behavior: 'auto' })
    }
    align()
    requestAnimationFrame(align)
}

export default function FullPageSideBar({ docs, isFixed = false }: Props) {
    const { isOpen } = useSidebar()
    const tocRef = React.useRef<HTMLDivElement>(null)

    const { sections, sectionOrder } = useMemo(() => {
        const grouped: Record<string, DocMeta[]> = {}
        const order: string[] = []
        for (const doc of docs) {
            if (!grouped[doc.section]) {
                grouped[doc.section] = []
                order.push(doc.section)
            }
            grouped[doc.section].push(doc)
        }
        return { sections: grouped, sectionOrder: order }
    }, [docs])

    const scrollToDoc = (docPath: string) => {
        scrollToElement(document.querySelector(`[data-doc-path="${CSS.escape(docPath)}"]`))
    }

    const scrollToSection = (section: string) => {
        scrollToElement(document.querySelector(`[data-section="${CSS.escape(section)}"]`))
    }

    return (
        <div className={`${isFixed && style.fixed} ${isOpen && style.open}`}>
            <div className={style.container}>
                <Island label="Table of contents">
                    <div className={style.links} ref={tocRef}>
                        {sectionOrder.map((section) => (
                            <React.Fragment key={section}>
                                <button
                                    onClick={() => scrollToSection(section)}
                                    className={style.sectionButton}
                                >
                                    <Text block>
                                        <div className={style.indent} data-indent="0">
                                            {section}
                                        </div>
                                    </Text>
                                </button>
                                {sections[section].map((doc, index) => (
                                    doc.title !== section && (
                                        <button
                                            key={doc.path}
                                            onClick={() => scrollToDoc(doc.path)}
                                            className={style.docButton}
                                        >
                                            <Text block>
                                                <div
                                                    className={style.indent}
                                                    style={{ '--distance': '0' } as React.CSSProperties}
                                                    data-indent="1"
                                                    data-relation={index === 0 ? 'child' : 'sibling'}
                                                >
                                                    {doc.title}
                                                </div>
                                            </Text>
                                        </button>
                                    )
                                ))}
                            </React.Fragment>
                        ))}
                    </div>
                </Island>
            </div>
        </div>
    )
}
