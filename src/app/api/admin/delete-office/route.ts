import { unlinkSync, readFileSync, writeFileSync, readdirSync, existsSync } from 'fs'
import path from 'path'
import { NextRequest, NextResponse } from 'next/server'

export async function DELETE(req: NextRequest) {
  try {
    const { airlineSlug, officeSlug } = await req.json()
    if (!airlineSlug || !officeSlug) {
      return NextResponse.json({ error: 'airlineSlug and officeSlug required' }, { status: 400 })
    }

    const filePath = path.join(process.cwd(), 'data/offices', airlineSlug, `${officeSlug}.json`)
    if (existsSync(filePath)) unlinkSync(filePath)

    // Airline officeCount update karo
    const airlineIndexFile = path.join(process.cwd(), 'data/airlines/_index.json')
    try {
      const raw = readFileSync(airlineIndexFile, 'utf-8')
      const index = JSON.parse(raw)
      const airlineIdx = index.findIndex((a: any) => a.slug === airlineSlug)
      if (airlineIdx >= 0) {
        const officesDir = path.join(process.cwd(), 'data/offices', airlineSlug)
        const count = existsSync(officesDir)
          ? readdirSync(officesDir).filter((f) => f.endsWith('.json')).length
          : 0
        index[airlineIdx].officeCount = count
        writeFileSync(airlineIndexFile, JSON.stringify(index, null, 2))
      }
    } catch {}

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Failed to delete office' }, { status: 500 })
  }
}