'use client'

import React, { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import style from './Tooltip.module.css'

type Placement = 'top' | 'bottom' | 'left' | 'right'

interface Props {
    children: React.ReactNode
    content: string
    placement?: Placement
    delay?: number
}

export default function Tooltip({ children, content, placement = 'bottom', delay = 300 }: Props) {
    const [pos, setPos] = useState<{ top: number; left: number; transform: string } | null>(null)
    const ref = useRef<HTMLSpanElement | null>(null)
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

    const clearTimer = useCallback(() => {
        if (timerRef.current !== null) {
            clearTimeout(timerRef.current)
            timerRef.current = null
        }
    }, [])

    const show = useCallback(() => {
        clearTimer()
        timerRef.current = setTimeout(() => {
            const el = ref.current
            if (!el) return
            const rect = el.getBoundingClientRect()
            const offset = 8
            let actual = placement
            if (actual === 'bottom' && rect.bottom + 40 > window.innerHeight) actual = 'top'
            if (actual === 'top' && rect.top - 40 < 0) actual = 'bottom'

            const pad = 8
            if (actual === 'top') {
                setPos({
                    top: rect.top - offset,
                    left: Math.min(Math.max(rect.left + rect.width / 2, pad + 40), window.innerWidth - pad - 40),
                    transform: 'translate(-50%, -100%)',
                })
            } else if (actual === 'left') {
                setPos({
                    top: rect.top + rect.height / 2,
                    left: rect.left - offset,
                    transform: 'translate(-100%, -50%)',
                })
            } else if (actual === 'right') {
                setPos({
                    top: rect.top + rect.height / 2,
                    left: rect.right + offset,
                    transform: 'translate(0, -50%)',
                })
            } else {
                setPos({
                    top: rect.bottom + offset,
                    left: Math.min(Math.max(rect.left + rect.width / 2, pad + 40), window.innerWidth - pad - 40),
                    transform: 'translate(-50%, 0)',
                })
            }
        }, delay)
    }, [clearTimer, delay, placement])

    const hide = useCallback(() => {
        clearTimer()
        setPos(null)
    }, [clearTimer])

    useEffect(() => clearTimer, [clearTimer])

    useEffect(() => {
        if (!pos) return
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') hide()
        }
        document.addEventListener('keydown', onKeyDown)
        return () => document.removeEventListener('keydown', onKeyDown)
    }, [pos, hide])

    return (
        <>
            <span
                ref={ref}
                onMouseEnter={show}
                onMouseLeave={hide}
                onFocus={show}
                onBlur={hide}
                style={{ display: 'inline-flex' }}
            >
                {children}
            </span>
            {pos && createPortal(
                <div
                    role="tooltip"
                    className={style.tooltip}
                    style={{
                        position: 'fixed',
                        top: pos.top,
                        left: pos.left,
                        transform: pos.transform,
                        whiteSpace: 'nowrap',
                    }}
                >
                    {content}
                </div>,
                document.body
            )}
        </>
    )
}
