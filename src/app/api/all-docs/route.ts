import { NextResponse } from 'next/server'
import { getOrLoadAllDocs, getOrLoadAllDocsGzip } from './cache'
import config from '@/../config.json'

export type { DocContent } from './cache'

const CACHE_CONTROL_HEADER = 'public, max-age=3600, stale-while-revalidate=86400'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const version = searchParams.get('v') ?? config.defaultVersion

  if (!config.allVersions.includes(version)) {
    return NextResponse.json({ docs: [], version }, { status: 404 })
  }

  const acceptEncoding = request.headers.get('accept-encoding') ?? ''
  const supportsGzip = acceptEncoding.includes('gzip')

  try {
    if (supportsGzip) {
      const gzipped = await getOrLoadAllDocsGzip(version)
      return new Response(new Uint8Array(gzipped), {
        headers: {
          'Content-Type': 'application/json',
          'Content-Encoding': 'gzip',
          'Cache-Control': CACHE_CONTROL_HEADER,
          'Vary': 'Accept-Encoding',
        },
      })
    }

    const data = await getOrLoadAllDocs(version)
    return NextResponse.json(data, {
      headers: {
        'Cache-Control': CACHE_CONTROL_HEADER,
        'Vary': 'Accept-Encoding',
      },
    })
  } catch (error) {
    console.error('Error fetching all docs:', error)
    return NextResponse.json({ docs: [], version }, { status: 500 })
  }
}
