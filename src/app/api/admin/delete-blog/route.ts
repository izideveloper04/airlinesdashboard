import { unlinkSync, readFileSync, writeFileSync } from 'fs'
import path from 'path'
import { NextRequest, NextResponse } from 'next/server'

const BLOG_DIR = path.join(process.cwd(), 'data/blog')
const INDEX_FILE = path.join(BLOG_DIR, '_index.json')

export async function DELETE(req: NextRequest) {
  const token = req.headers.get('x-admin-token')
  if (token !== process.env.ADMIN_TOKEN) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const { slug } = await req.json()
    if (!slug) {
      return NextResponse.json({ error: 'slug required' }, { status: 400 })
    }

    // 1. Post JSON file delete karo
    const filePath = path.join(BLOG_DIR, `${slug}.json`)
    try {
      unlinkSync(filePath)
    } catch {}

    // 2. _index.json se entry hatao
    try {
      const raw = readFileSync(INDEX_FILE, 'utf-8')
      const index = JSON.parse(raw).filter((p: any) => p.slug !== slug)
      writeFileSync(INDEX_FILE, JSON.stringify(index, null, 2))
    } catch {}

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Failed to delete' }, { status: 500 })
  }
}