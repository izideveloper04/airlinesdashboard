import { writeFileSync, mkdirSync, readFileSync } from 'fs'
import path from 'path'
import { NextRequest, NextResponse } from 'next/server'

const AIRLINES_DIR = path.join(process.cwd(), 'data/airlines')
const INDEX_FILE = path.join(AIRLINES_DIR, '_index.json')

export async function POST(req: NextRequest) {
  try {
    const data = await req.json()

    if (!data.slug || !data.name || !data.iataCode) {
      return NextResponse.json(
        { error: 'Required: slug, name, iataCode' },
        { status: 400 }
      )
    }

    const safeSlug = data.slug
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, '-')
      .replace(/-+/g, '-')
      .replace(/(^-|-$)/g, '')

    const now = new Date().toISOString().split('T')[0]

    const airlineData = {
      ...data,
      slug: safeSlug,
      updatedAt: now,
    }

    // 1. Individual airline JSON save karo
    mkdirSync(AIRLINES_DIR, { recursive: true })
    writeFileSync(
      path.join(AIRLINES_DIR, `${safeSlug}.json`),
      JSON.stringify(airlineData, null, 2)
    )

    // 2. _index.json update karo
    let index = []
    try {
      const raw = readFileSync(INDEX_FILE, 'utf-8')
      index = JSON.parse(raw)
    } catch {}

    const indexEntry = {
      slug: safeSlug,
      name: data.name,
      iataCode: data.iataCode,
      logo: data.logo || '',
      isFeatured: data.isFeatured || false,
      officeCount: data.officeCount || 0,
    }

    const existingIdx = index.findIndex((a: any) => a.slug === safeSlug)
    if (existingIdx >= 0) {
      index[existingIdx] = indexEntry
    } else {
      index.push(indexEntry)
      // Alphabetically sort karo
      index.sort((a: any, b: any) => a.name.localeCompare(b.name))
    }

    writeFileSync(INDEX_FILE, JSON.stringify(index, null, 2))

    // 3. ISR revalidate
    try {
      await fetch(`${process.env.NEXT_PUBLIC_SITE_URL}/api/revalidate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-revalidate-token': process.env.REVALIDATE_TOKEN!,
        },
        body: JSON.stringify({ type: 'airline', slug: safeSlug }),
      })
    } catch {}

    return NextResponse.json({ success: true, slug: safeSlug })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Failed to save airline' }, { status: 500 })
  }
}