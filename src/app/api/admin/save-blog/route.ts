import { writeFileSync, mkdirSync, readFileSync } from 'fs'
import path from 'path'
import { NextRequest, NextResponse } from 'next/server'

const BLOG_DIR = path.join(process.cwd(), 'data/blog')
const INDEX_FILE = path.join(BLOG_DIR, '_index.json')

export async function POST(req: NextRequest) {
  try {
    const data = await req.json()

    if (!data.slug || !data.title || !data.content) {
      return NextResponse.json(
        { error: 'Required: slug, title, content' },
        { status: 400 }
      )
    }

    const safeSlug = data.slug
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, '-')
      .replace(/-+/g, '-')
      .replace(/(^-|-$)/g, '')

    const now = new Date().toISOString().split('T')[0]

    const postData = {
      ...data,
      slug: safeSlug,
      publishedAt: data.publishedAt || now,
      updatedAt: now,
    }

    mkdirSync(BLOG_DIR, { recursive: true })
    writeFileSync(
      path.join(BLOG_DIR, `${safeSlug}.json`),
      JSON.stringify(postData, null, 2)
    )

    // _index.json update karo
    let index = []
    try {
      const raw = readFileSync(INDEX_FILE, 'utf-8')
      index = JSON.parse(raw)
    } catch {}

    const indexEntry = {
      slug: safeSlug,
      title: postData.title,
      excerpt: postData.excerpt || '',
      featuredImage: postData.featuredImage || '',
      category: postData.category || 'General',
      author: postData.author || 'Admin',
      publishedAt: postData.publishedAt,
      updatedAt: now,
      readingTime: postData.readingTime || '3 min',
    }

    const existingIdx = index.findIndex((p: any) => p.slug === safeSlug)
    if (existingIdx >= 0) {
      index[existingIdx] = indexEntry
    } else {
      index.unshift(indexEntry)
    }

    writeFileSync(INDEX_FILE, JSON.stringify(index, null, 2))

    // ISR revalidate
    try {
      await fetch(`${process.env.NEXT_PUBLIC_SITE_URL}/api/revalidate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-revalidate-token': process.env.REVALIDATE_TOKEN!,
        },
        body: JSON.stringify({ type: 'blog', slug: safeSlug }),
      })
    } catch {}

    return NextResponse.json({ success: true, slug: safeSlug })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Failed to save post' }, { status: 500 })
  }
}