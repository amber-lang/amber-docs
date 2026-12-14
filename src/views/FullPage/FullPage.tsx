import style from './FullPage.module.css'
import markdownStyle from '@/components/Markdown/Markdown.module.css'
import NavigationLayout from '@/layouts/NavigationLayout/NavigationLayout'
import FullPageSideBar from './SideBar/FullPageSideBar'
import FullPageTracker from './FullPageTracker'
import MarkdownEnhancer from '@/components/Markdown/MarkdownEnhancer'
import SettingsGrid from '@/components/SettingsGrid/SettingsGrid'
import Sheet from '@/components/Sheet/Sheet'
import SearchBar from '@/components/SearchBar/SearchBar'
import { getAllDocsWithHtml, RenderedDocContent } from '@/app/api/all-docs/cache'
import { DocMeta } from './constants'

interface Props {
    version: string
}

export default async function FullPage({ version }: Props) {
    const docs = await getAllDocsWithHtml(version)

    const docMeta: DocMeta[] = docs.map(({ path, title, section }) => ({
        path,
        title,
        section,
    }))

    const sections: Record<string, RenderedDocContent[]> = {}
    const sectionOrder: string[] = []
    for (const doc of docs) {
        if (!sections[doc.section]) {
            sections[doc.section] = []
            sectionOrder.push(doc.section)
        }
        sections[doc.section].push(doc)
    }

    return (
        <NavigationLayout>
            <div className='left'>
                <FullPageSideBar docs={docMeta} isFixed />
            </div>
            <div className='right'>
                <MarkdownEnhancer scrollToHash={false}>
                    <div className={style.container}>
                        {sectionOrder.map((section) => (
                            <div key={section} data-section={section}>
                                <h1 className={style.sectionTitle}>{section}</h1>
                                {sections[section].map((doc) => (
                                    <div
                                        key={doc.path}
                                        data-doc-path={doc.path}
                                        className={style.docContent}
                                    >
                                        {doc.title !== section && (
                                            <h1 className={style.docTitle}>{doc.title}</h1>
                                        )}
                                        <div
                                            className={markdownStyle.markdown}
                                            dangerouslySetInnerHTML={{ __html: doc.html }}
                                        />
                                    </div>
                                ))}
                            </div>
                        ))}
                    </div>
                </MarkdownEnhancer>
            </div>
            <FullPageTracker docs={docMeta} />
            <Sheet>
                <div className={style.search}>
                    <SearchBar variant='body' dockable />
                </div>
                <FullPageSideBar docs={docMeta} />
                <SettingsGrid />
            </Sheet>
        </NavigationLayout>
    )
}
