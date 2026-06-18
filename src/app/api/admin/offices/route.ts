import { readdirSync, readFileSync, existsSync } from 'fs'
import path from 'path'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const airlineSlug = searchParams.get('airline')

    const OFFICES_DIR = path.join(process.cwd(), 'data/offices')

    if (airlineSlug) {
      // Specific airline ke offices
      const dir = path.join(OFFICES_DIR, airlineSlug)
      if (!existsSync(dir)) return NextResponse.json([])

      const files = readdirSync(dir).filter((f) => f.endsWith('.json'))
      const offices = files.map((file) => {
        const raw = readFileSync(path.join(dir, file), 'utf-8')
        return JSON.parse(raw)
      })
      return NextResponse.json(offices)
    }

    // Saare airlines ke saare offices (admin list ke liye)
    const allOffices: any[] = []
    if (!existsSync(OFFICES_DIR)) return NextResponse.json([])

    const airlines = readdirSync(OFFICES_DIR)
    for (const airline of airlines) {
      const airlineDir = path.join(OFFICES_DIR, airline)
      try {
        const files = readdirSync(airlineDir).filter((f) => f.endsWith('.json'))
        for (const file of files) {
          const raw = readFileSync(path.join(airlineDir, file), 'utf-8')
          const office = JSON.parse(raw)
          // Sirf zaruri fields lo (list view ke liye)
          allOffices.push({
            slug: office.slug,
            airlineSlug: office.airlineSlug,
            airlineName: office.airlineName,
            fullTitle: office.fullTitle,
            city: office.city,
            country: office.country,
            isPublished: office.isPublished,
            isFeatured: office.isFeatured,
            updatedAt: office.updatedAt,
          })
        }
      } catch {}
    }

    // Latest updated pehle
    allOffices.sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    )

    return NextResponse.json(allOffices)
  } catch (err) {
    console.error(err)
    return NextResponse.json([])
  }
}