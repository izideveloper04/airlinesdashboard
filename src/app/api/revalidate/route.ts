import { revalidatePath } from 'next/cache'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  const token = req.headers.get('x-revalidate-token')
  if (token !== process.env.REVALIDATE_TOKEN) {
    return NextResponse.json({ error: 'Invalid token' }, { status: 401 })
  }

  try {
    const body = await req.json()

    switch (body.type) {
      case 'blog':
        revalidatePath(`/blog/${body.slug}`)
        revalidatePath('/blog')
        break

      case 'office':
        revalidatePath(`/${body.airlineSlug}/${body.officeSlug}`)
        revalidatePath(`/${body.airlineSlug}`)
        break

      case 'airline':
        revalidatePath(`/${body.slug}`)
        revalidatePath('/airlines')
        break

      default:
        // Sab kuch revalidate karo
        revalidatePath('/', 'layout')
    }

    revalidatePath('/sitemap.xml')

    return NextResponse.json({ revalidated: true, at: new Date().toISOString() })
  } catch (err) {
    return NextResponse.json({ error: 'Revalidation failed' }, { status: 500 })
  }
}