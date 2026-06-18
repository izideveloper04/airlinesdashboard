import { unlinkSync, readFileSync, writeFileSync, rmSync, existsSync } from 'fs'
import path from 'path'
import { NextRequest, NextResponse } from 'next/server'

export async function DELETE(req: NextRequest) {
  try {
    const { slug } = await req.json()
    if (!slug) return NextResponse.json({ error: 'slug required' }, { status: 400 })

    const AIRLINES_DIR = path.join(process.cwd(), 'data/airlines')

    // 1. Airline JSON delete karo
    const airlineFile = path.join(AIRLINES_DIR, `${slug}.json`)
    if (existsSync(airlineFile)) unlinkSync(airlineFile)

    // 2. Offices folder delete karo (saare offices bhi)
    const officesDir = path.join(process.cwd(), 'data/offices', slug)
    if (existsSync(officesDir)) rmSync(officesDir, { recursive: true })

    // 3. _index.json se hata do
    const indexFile = path.join(AIRLINES_DIR, '_index.json')
    try {
      const raw = readFileSync(indexFile, 'utf-8')
      const index = JSON.parse(raw).filter((a: any) => a.slug !== slug)
      writeFileSync(indexFile, JSON.stringify(index, null, 2))
    } catch {}

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Failed to delete' }, { status: 500 })
  }
}