import { useEffect, useState } from 'react'
import { SearchResult } from './types'

const searchCache = new Map<string, SearchResult[]>()

/**
 * Manages data fetching for search results.
 */
export function useSearchResult(version: string, query: string) {
    const [result, setResult] = useState<SearchResult[]>([])
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<Error | null>(null)

    useEffect(() => {
        if (!query) {
            setResult([])
            setIsLoading(false)
            setError(null)
            return
        }

        const url = `/api/search?v=${encodeURIComponent(version)}&q=${encodeURIComponent(query)}`
        const cached = searchCache.get(url)
        if (cached) {
            setResult(cached)
            setIsLoading(false)
            setError(null)
            return
        }

        const controller = new AbortController()
        setResult([])
        setIsLoading(true)
        setError(null)

        fetch(url, { signal: controller.signal })
            .then((res) => {
                if (!res.ok) throw new Error('Search request failed')
                return res.json()
            })
            .then((data) => {
                const items = (data?.results?.slice(0, 5) ?? []) as SearchResult[]
                searchCache.set(url, items)
                setResult(items)
                setIsLoading(false)
            })
            .catch((err) => {
                if (err?.name === 'AbortError') return
                setResult([])
                setError(err instanceof Error ? err : new Error(String(err)))
                setIsLoading(false)
            })

        return () => controller.abort()
    }, [version, query])

    return { result, isLoading, error }
}
