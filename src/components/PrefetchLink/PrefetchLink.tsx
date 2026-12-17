'use client'

import React from 'react'
import Link from 'next/link'

interface Props extends React.ComponentProps<typeof Link> {
    /** Deprecated: kept for backwards compatibility; Next.js Link handles RSC prefetching. */
    docPath?: string
    children: React.ReactNode
}

export default function PrefetchLink({ docPath: _docPath, children, ...props }: Props) {
    return (
        <Link {...props}>
            {children}
        </Link>
    )
}
