import { promises as fs } from 'fs'
import path from 'path'
import { gzip } from 'zlib'
import { promisify } from 'util'
import config from '@/../config.json'
import { getFlatTableOfContents } from '@/utils/docs'
import { getDocument } from '@/utils/files'
import { renderMarkdown } from '@/components/Markdown/renderMarkdown'

const gzipAsync = promisify(gzip)

export interface DocContent {
    path: string
    title: string
    content: string
    section: string
}

export interface RenderedDocContent {
    path: string
    title: string
    section: string
    html: string
}

export interface AllDocsResponse {
    docs: DocContent[]
    version: string
}

interface GlobalDocsCache {
    allDocsGzip: Map<string, Buffer>
    allDocsJson: Map<string, AllDocsResponse>
    allDocsHtml: Map<string, RenderedDocContent[]>
}

const globalForDocsCache = globalThis as typeof globalThis & {
    __amberAllDocsCache?: GlobalDocsCache
}

function getCache(): GlobalDocsCache {
    if (!globalForDocsCache.__amberAllDocsCache) {
        globalForDocsCache.__amberAllDocsCache = {
            allDocsGzip: new Map<string, Buffer>(),
            allDocsJson: new Map<string, AllDocsResponse>(),
            allDocsHtml: new Map<string, RenderedDocContent[]>(),
        }
    }
    return globalForDocsCache.__amberAllDocsCache
}

const isProd = () => process.env.NODE_ENV === 'production'

/**
 * Get the pre-computed gzipped all-docs response for a version
 */
export function getCachedAllDocsGzip(version: string): Buffer | null {
    return getCache().allDocsGzip.get(version) ?? null
}

/**
 * Get the pre-computed all-docs JSON response for a version
 */
export function getCachedAllDocs(version: string): AllDocsResponse | null {
    return getCache().allDocsJson.get(version) ?? null
}

async function loadAllDocsForVersion(version: string): Promise<AllDocsResponse> {
    const indexPath = path.join(process.cwd(), 'docs', version, 'index.json')
    const indexContent = await fs.readFile(indexPath, 'utf-8')
    const { docs: toc } = JSON.parse(indexContent)

    const flatDocs = getFlatTableOfContents(toc)
    const localDocMeta = flatDocs
        .filter((doc) => !doc.url)
        .map(doc => ({
            ...doc,
            section: doc.section ?? doc.title,
            fullPath: `${version}/${doc.path}`
        }))

    const docs = await Promise.all(
        localDocMeta.map(async ({ path: docPath, title, section, fullPath }) => {
            const doc = await getDocument(fullPath)
            if (!doc) {
                throw new Error(`Failed to load local chapter "${fullPath}"`)
            }
            return { path: docPath, title, section, content: doc.content }
        })
    )

    return { docs, version }
}

export async function getOrLoadAllDocs(version: string): Promise<AllDocsResponse> {
    const cache = getCache()
    if (isProd()) {
        const cached = cache.allDocsJson.get(version)
        if (cached) return cached
    }

    const response = await loadAllDocsForVersion(version)
    if (isProd()) {
        cache.allDocsJson.set(version, response)
    }
    return response
}

export async function getOrLoadAllDocsGzip(version: string): Promise<Buffer> {
    const cache = getCache()
    if (isProd()) {
        const cached = cache.allDocsGzip.get(version)
        if (cached) return cached
    }

    const response = await getOrLoadAllDocs(version)
    const gzipped = await gzipAsync(JSON.stringify(response))
    if (isProd()) {
        cache.allDocsGzip.set(version, gzipped)
    }
    return gzipped
}

export async function getAllDocsWithHtml(version: string): Promise<RenderedDocContent[]> {
    const cache = getCache()
    if (isProd()) {
        const cached = cache.allDocsHtml.get(version)
        if (cached) return cached
    }

    const { docs } = await getOrLoadAllDocs(version)
    const rendered: RenderedDocContent[] = docs.map((doc) => ({
        path: doc.path,
        title: doc.title,
        section: doc.section,
        html: renderMarkdown(doc.content, `/${version}/${doc.path}`),
    }))

    if (isProd()) {
        cache.allDocsHtml.set(version, rendered)
    }
    return rendered
}

/**
 * Preload all docs and pre-compute gzipped responses for all versions.
 * This should be called from instrumentation.ts
 */
export async function preloadAllDocs() {
    const versions = config.allVersions
    const cache = getCache()
    let totalDocs = 0

    for (const version of versions) {
        try {
            const response = await loadAllDocsForVersion(version)
            cache.allDocsJson.set(version, response)

            const gzipped = await gzipAsync(JSON.stringify(response))
            cache.allDocsGzip.set(version, gzipped)

            totalDocs += response.docs.length
        } catch (error) {
            console.error(`Failed to preload docs for version ${version}:`, error)
        }
    }

    console.log(`✓ Preloaded ${totalDocs} docs into memory cache (with gzip)`)
}
