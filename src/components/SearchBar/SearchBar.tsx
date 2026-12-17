'use client'

import style from './SearchBar.module.css'
import { useState, useRef, useEffect, useCallback } from 'react'
import { createPortal } from 'react-dom'
import useVersion from '@/contexts/VersionContext/useVersion'
import Icon from '@/components/Icon/Icon'
import { Props } from './types'
import { useSearchResult } from './useSearchResult'
import { useDockedSearch } from './useDockedSearch'
import { useSearchKeyboard } from './useSearchKeyboard'
import { SearchDropdown } from './SearchDropdown'

export default function SearchBar({ variant = 'body', placeholder = 'Search documentation', dockable = false }: Props) {
    const { version } = useVersion()
    const [query, setQuery] = useState('')
    const [isInputFocused, setIsInputFocused] = useState(false)
    const inputRef = useRef<HTMLInputElement | null>(null)
    const internalRef = useRef<HTMLDivElement | null>(null)
    const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
    const { result, isLoading } = useSearchResult(version, query)
    const { isDocked } = useDockedSearch(isInputFocused, dockable, inputRef, internalRef)
    const { selectedIndex, handleKeyDown, setSelectedIndex } = useSearchKeyboard(result, inputRef, setIsInputFocused)
    const [dropdownPos, setDropdownPos] = useState<{ top: number; left: number; placement: 'top' | 'bottom' }>({
        top: 0,
        left: 0,
        placement: 'bottom',
    })

    const debounceQuery = useCallback((val: string) => {
        if (debounceRef.current !== null) clearTimeout(debounceRef.current)
        debounceRef.current = setTimeout(() => {
            setQuery(val)
            setSelectedIndex(-1)
        }, 500)
    }, [setSelectedIndex])

    useEffect(() => {
        return () => {
            if (debounceRef.current !== null) clearTimeout(debounceRef.current)
        }
    }, [])

    const showResults = isInputFocused && query.length > 0 && !isLoading
    // Viewport tracking for mobile keyboard
    const [bottomOffset, setBottomOffset] = useState(0)

    useEffect(() => {
        if (!isDocked || typeof window === 'undefined' || !window.visualViewport) return

        const updateOffset = () => {
            const vvh = window.visualViewport?.height || window.innerHeight
            const vh = window.innerHeight
            setBottomOffset(vh - vvh)
        }

        updateOffset()
        window.visualViewport.addEventListener('resize', updateOffset)
        window.visualViewport.addEventListener('scroll', updateOffset)

        return () => {
            window.visualViewport?.removeEventListener('resize', updateOffset)
            window.visualViewport?.removeEventListener('scroll', updateOffset)
        }
    }, [isDocked])

    useEffect(() => {
        if (!showResults) return
        const updatePos = () => {
            const el = internalRef.current
            if (!el) return
            const rect = el.getBoundingClientRect()
            const width = isDocked ? Math.min(400, window.innerWidth - 40) : 400
            const pad = 10
            const left = Math.min(
                Math.max(rect.left + rect.width / 2 - width / 2, pad),
                window.innerWidth - width - pad
            )
            const spaceBelow = window.innerHeight - rect.bottom
            const placement: 'top' | 'bottom' = spaceBelow < 220 && rect.top > spaceBelow ? 'top' : 'bottom'
            const top = placement === 'bottom' ? rect.bottom + 8 : rect.top - 8
            setDropdownPos({ top, left, placement })
        }
        updatePos()
        window.addEventListener('resize', updatePos)
        window.addEventListener('scroll', updatePos, true)
        return () => {
            window.removeEventListener('resize', updatePos)
            window.removeEventListener('scroll', updatePos, true)
        }
    }, [showResults, isDocked, bottomOffset])

    return (
        <div
            ref={internalRef}
            className={[style[variant], !isDocked && style.base, isDocked && style.docked].filter(Boolean).join(' ')}
            style={isDocked ? { bottom: bottomOffset } : undefined}
        >
            <input
                ref={inputRef}
                type="text"
                placeholder={placeholder}
                onChange={(e) => debounceQuery(e.target.value)}
                onFocus={() => setIsInputFocused(true)}
                onBlur={() => setTimeout(() => setIsInputFocused(false), 100)}
                onKeyDown={handleKeyDown}
                autoCorrect='off'
                autoCapitalize='off'
                spellCheck='false'
            />

            {!query && !isInputFocused && (
                <div className={style.shortcut}>
                    <Icon src="/internal/shortcut.svg" size="40px" color="var(--description)" />
                </div>
            )}

            {showResults && createPortal(
                <SearchDropdown
                    results={result}
                    selectedIndex={selectedIndex}
                    show={showResults}
                    isDocked={isDocked}
                    top={dropdownPos.top}
                    left={dropdownPos.left}
                    placement={dropdownPos.placement}
                    onSelect={() => setIsInputFocused(false)}
                />,
                document.body
            )}

            {isDocked && createPortal(
                <div className={style.backdrop} onClick={() => inputRef.current?.blur()} />,
                document.body
            )}
        </div>
    )
}
