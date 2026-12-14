import copy from 'copy-to-clipboard'

const MAX = 50
const THRESHOLD = 10

export default function attachSwipeToCopy(root: HTMLElement, containerClass: string): () => void {
    let activePointerId: number | null = null
    let activeBlock: HTMLDivElement | null = null
    let activeSideAction: HTMLDivElement | null = null
    let startX = 0

    const moveBack = (block: HTMLDivElement, sideAction: HTMLDivElement) => {
        sideAction.style.opacity = '0'
        block.style.transitionDuration = '200ms'
        block.style.transform = 'translate(0, 0)'
        setTimeout(() => {
            block.style.transitionDuration = 'unset'
        }, 100)
    }

    const resetActive = () => {
        if (!activeBlock || !activeSideAction) {
            activePointerId = null
            activeBlock = null
            activeSideAction = null
            return
        }
        const block = activeBlock
        const sideAction = activeSideAction
        activePointerId = null
        activeBlock = null
        activeSideAction = null
        moveBack(block, sideAction)
    }

    const onPointerDown = (e: PointerEvent) => {
        if (activePointerId !== null) return

        const target = e.target as HTMLElement | null
        const block = target?.closest(`.${containerClass}`) as HTMLDivElement | null
        if (!block || !root.contains(block)) return

        const sideAction = block.children[0] as HTMLDivElement | undefined
        const code = block.children[1] as HTMLDivElement | undefined
        if (!sideAction || !code) return

        // Check if user is scrolling code block or is trying to swipe
        if (code.tagName === 'PRE') {
            const codeBlock = code.children[0] as HTMLDivElement | undefined
            if (codeBlock && codeBlock.scrollLeft > 0) return
        }

        activePointerId = e.pointerId
        activeBlock = block
        activeSideAction = sideAction
        startX = e.x
    }

    const onPointerMove = (e: PointerEvent) => {
        if (activePointerId === null || e.pointerId !== activePointerId) return
        if (!activeBlock || !activeSideAction) return
        const delta = e.x - startX
        if (delta < 0 || delta > MAX) return
        activeBlock.style.transform = `translate(${delta}px, 0)`
        activeSideAction.style.opacity = `${delta / MAX}`
    }

    const onScroll = () => {
        if (activePointerId === null) return
        resetActive()
    }

    const onPointerCancel = (e: PointerEvent) => {
        if (activePointerId === null || e.pointerId !== activePointerId) return
        resetActive()
    }

    const onPointerUp = (e: PointerEvent) => {
        if (activePointerId === null || e.pointerId !== activePointerId) return
        if (!activeBlock || !activeSideAction) {
            activePointerId = null
            return
        }

        const block = activeBlock
        const sideAction = activeSideAction
        activePointerId = null
        activeBlock = null
        activeSideAction = null

        if (e.x - startX < MAX - THRESHOLD) {
            moveBack(block, sideAction)
            return
        }

        const id = sideAction.getAttribute('id') || block.children[1]?.getAttribute('id')
        // This is a workaround for a bug in Safari where the clipboard API doesn't work without a user gesture on iOS
        if (id) copy(window.location.href.split('#')[0] + `#${id}`)
        else copy(block.innerText)
        sideAction.click()
        setTimeout(() => {
            moveBack(block, sideAction)
        }, 1000)
    }

    root.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('pointercancel', onPointerCancel)
    window.addEventListener('pointerup', onPointerUp)

    return () => {
        resetActive()
        root.removeEventListener('pointerdown', onPointerDown)
        window.removeEventListener('pointermove', onPointerMove)
        window.removeEventListener('scroll', onScroll)
        window.removeEventListener('pointercancel', onPointerCancel)
        window.removeEventListener('pointerup', onPointerUp)
    }
}
