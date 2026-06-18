import { writeFileSync, mkdirSync, readFileSync, existsSync } from 'fs'
import path from 'path'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  try {
    const data = await req.json()

    if (!data.slug || !data.airlineSlug || !data.fullTitle) {
      return NextResponse.json(
        { error: 'Required: slug, airlineSlug, fullTitle' },
        { status: 400 }
      )
    }

    const safeSlug = data.slug.toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-').replace(/(^-|-$)/g, '')
    const safeAirline = data.airlineSlug.toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-').replace(/(^-|-$)/g, '')

    const now = new Date().toISOString().split('T')[0]

    const officeData = {
      ...data,
      slug: safeSlug,
      airlineSlug: safeAirline,
      publishedAt: data.publishedAt || now,
      updatedAt: now,
    }

    // Folder + file save karo
    const dir = path.join(process.cwd(), 'data/offices', safeAirline)
    mkdirSync(dir, { recursive: true })
    writeFileSync(
      path.join(dir, `${safeSlug}.json`),
      JSON.stringify(officeData, null, 2)
    )

    // Airline officeCount update karo _index.json mein
    const airlineIndexFile = path.join(process.cwd(), 'data/airlines/_index.json')
    try {
      const raw = readFileSync(airlineIndexFile, 'utf-8')
      const index = JSON.parse(raw)
      const airlineIdx = index.findIndex((a: any) => a.slug === safeAirline)
      if (airlineIdx >= 0) {
        // Count offices folder se
        const officesDir = path.join(process.cwd(), 'data/offices', safeAirline)
        const count = existsSync(officesDir)
          ? require('fs').readdirSync(officesDir).filter((f: string) => f.endsWith('.json')).length
          : 0
        index[airlineIdx].officeCount = count
        writeFileSync(airlineIndexFile, JSON.stringify(index, null, 2))
      }
    } catch {}

    // ISR revalidate
    try {
      await fetch(`${process.env.NEXT_PUBLIC_SITE_URL}/api/revalidate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-revalidate-token': process.env.REVALIDATE_TOKEN!,
        },
        body: JSON.stringify({ type: 'office', airlineSlug: safeAirline, officeSlug: safeSlug }),
      })
    } catch {}

    return NextResponse.json({ success: true, url: `/${safeAirline}/${safeSlug}/` })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Failed to save office' }, { status: 500 })
  }
}