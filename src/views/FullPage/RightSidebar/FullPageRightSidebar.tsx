'use client'

import React from 'react'
import useSidebar from '@/contexts/DocumentContext/useSidebar'
import style from './FullPageRightSidebar.module.css'
import { Island } from '@/components/Island'
import { DocMeta } from '../constants'

interface Props {
    activeDoc: DocMeta | null
}

export default function FullPageRightSidebar({ activeDoc }: Props) {
    const { isOpen } = useSidebar()

    return (
        <div className={`${style.aside} ${isOpen ? style.open : ''}`}>
            <div className={style.container}>
                {activeDoc && (
                    <Island label=''>
                        <div className={style.currentLabel}>Currently reading</div>
                        <div className={style.currentTitle}>{activeDoc.title}</div>
                    </Island>
                )}
            </div>
        </div>
    )
}
