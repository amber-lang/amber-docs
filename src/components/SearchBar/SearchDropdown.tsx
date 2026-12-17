import Link from 'next/link'
import Icon from '@/components/Icon/Icon'
import style from './SearchBar.module.css'
import { SearchResult } from './types'

interface SearchDropdownProps {
    results: SearchResult[]
    selectedIndex: number
    show: boolean
    isDocked: boolean
    top: number
    left: number
    placement: 'top' | 'bottom'
    onSelect: () => void
}

export function SearchDropdown({
    results,
    selectedIndex,
    show,
    isDocked,
    top,
    left,
    placement,
    onSelect
}: SearchDropdownProps) {
    if (!show) return null

    return (
        <div
            className={[style.options, style.show, placement === 'top' && style.flip].filter(Boolean).join(' ')}
            style={{
                position: 'fixed',
                top,
                left,
                transform: placement === 'top' ? 'translateY(-100%) translateZ(0)' : 'translateZ(0)',
                width: isDocked ? 'min(400px, calc(100vw - 40px))' : 400,
                zIndex: 1001
            }}
        >
            {results.map((item, index) => (
                <Link href={`/${item.path}`} key={item.path} onClick={onSelect}>
                    <div className={`${style.option} ${index === selectedIndex ? style.selected : ''}`}>
                        <Icon
                            src={item.matches >= 1000 ? '/internal/hash.svg' : '/internal/document.svg'}
                            size="14px"
                            color="var(--border)"
                        />
                        {item.parentTitle ? (
                            <span>
                                <span style={{ opacity: 0.5 }}>{item.parentTitle} {'>'} </span>
                                {item.title}
                            </span>
                        ) : (
                            item.title
                        )}
                    </div>
                </Link>
            ))}
            {results.length === 0 && (
                <div className={[style.option, style.disabled].join(' ')}>No results found</div>
            )}
        </div>
    )
}
