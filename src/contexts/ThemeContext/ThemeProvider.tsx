'use client'

import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { ThemeContext } from './useTheme'
import { ThemeMode, ThemeConfig, defaultThemeConfig } from './config'

interface Props {
    children: React.ReactNode,
    mode?: ThemeMode,
    theme?: ThemeConfig
}

const DEFAULT_THEME = defaultThemeConfig()

export default function ThemeProvider({ children, mode, theme }: Props) {
    const [themeMode, setThemeMode] = useState<ThemeMode | null>(null)
    const globalTheme = theme ?? DEFAULT_THEME

    useEffect(() => {
        // Sync state with the attribute set by ThemeScript
        const currentMode = document.documentElement.getAttribute('mode') as ThemeMode
        if (currentMode) {
            setThemeMode(currentMode)
        } else {
            setThemeMode('light')
        }
    }, [])

    useEffect(() => {
        if (!themeMode) return
        if (themeMode === 'dark') {
            document.documentElement.setAttribute('mode', 'dark')
        } else {
            document.documentElement.setAttribute('mode', 'light')
        }
    }, [themeMode])

    useEffect(() => {
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', event => {
            setThemeMode(event.matches ? 'dark' : 'light')
        })
        const metaThemeColor = document.querySelector('meta[name="theme-color"]')
        if (!metaThemeColor) {
             document.head.insertAdjacentHTML('beforeend', `<meta name="theme-color" content="${globalTheme[themeMode || 'light'].background}">`)
        }
    }, [])

    useEffect(() => {
        if (!themeMode) return
        const themeColorMetaTag = document.querySelector('meta[name="theme-color"]')
        if (themeColorMetaTag) {
            themeColorMetaTag.setAttribute('content', globalTheme[themeMode].background)
        }
    }, [themeMode, globalTheme])

    const handleSetThemeMode = useCallback((value: ThemeMode) => {
        setThemeMode(value)
    }, [])

    const contextValue = useMemo(() => ({
        theme: globalTheme,
        mode: themeMode || 'light',
        setThemeMode: handleSetThemeMode
    }), [globalTheme, themeMode, handleSetThemeMode])

    return (
        <ThemeContext.Provider value={contextValue}>
            {children}
        </ThemeContext.Provider>
    )
}