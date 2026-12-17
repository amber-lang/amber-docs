import NotFound from '../not-found'
import { getDocument } from '@/utils/files'
import Main from '@/views/Main/Main'
import Page from '@/views/Page/Page'
import VersionProvider from '@/contexts/VersionContext/VersionProvider'
import { getLocation } from '@/utils/urls'
import { getTableOfContents, TocSection } from '@/utils/docsServer'
import config from '@/../config.json'

interface Props {
  params: Promise<{
    slug: string[]
  }>
}

function collectDocPaths(sections: TocSection[], out: string[]) {
    for (const section of sections) {
        if (!section.url && section.path) {
            out.push(section.path)
        }
        if (section.docs.length > 0) {
            collectDocPaths(section.docs, out)
        }
    }
}

export async function generateStaticParams() {
    const params: { slug: string[] }[] = []
    for (const version of config.allVersions) {
        params.push({ slug: [version] })
        const toc = await getTableOfContents(version)
        const docPaths: string[] = []
        collectDocPaths(toc, docPaths)
        for (const docPath of docPaths) {
            const segments = docPath.split('/').filter(Boolean)
            if (segments.length === 0) continue
            params.push({ slug: [version, ...segments] })
            if (version === config.defaultVersion) {
                params.push({ slug: segments })
            }
        }
    }
    return params
}

export default async function Post({ params }: Props) {
    const { slug } = await params
    const location = getLocation(slug)
    
    if (location.slug.length == 0) return (
        <VersionProvider version={location.version}>
            <Main location={location} />
        </VersionProvider>
    )
    const document = await getDocument(location.fullPath)
    if (!document) return (
        <VersionProvider version={location.version}>
            <NotFound />
        </VersionProvider>
    )
    return (
        <VersionProvider version={location.version}>
            <Page document={document} location={location} />
        </VersionProvider>
    )
}
