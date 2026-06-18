import fs from 'fs'
import path from 'path'
import type { BlogPost, BlogPostIndex } from '@/types'

const BLOG_DIR = path.join(process.cwd(), 'data/blog')

// Blog listing page ke liye — sirf index data
export async function getAllBlogPosts(): Promise<BlogPostIndex[]> {
  try {
    const raw = fs.readFileSync(path.join(BLOG_DIR, '_index.json'), 'utf-8')
    const posts = JSON.parse(raw) as BlogPostIndex[]
    // publishedAt se sort karo — newest first
    return posts.sort(
      (a, b) =>
        new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    )
  } catch {
    return []
  }
}

// Single post detail
export async function getBlogPost(slug: string): Promise<BlogPost | null> {
  try {
    const filePath = path.join(BLOG_DIR, `${slug}.json`)
    const raw = fs.readFileSync(filePath, 'utf-8')
    return JSON.parse(raw) as BlogPost
  } catch {
    return null
  }
}

// Sitemap + generateStaticParams ke liye
export async function getAllBlogSlugs(): Promise<
  { slug: string; updatedAt: string }[]
> {
  const posts = await getAllBlogPosts()
  return posts.map((p) => ({ slug: p.slug, updatedAt: p.updatedAt }))
}

// Related posts fetch karo (slugs array se)
export async function getRelatedPosts(
  slugs: string[]
): Promise<BlogPostIndex[]> {
  const allPosts = await getAllBlogPosts()
  return allPosts.filter((p) => slugs.includes(p.slug)).slice(0, 3)
}

// Latest N posts — sidebar widget ke liye
export async function getLatestPosts(limit = 6): Promise<BlogPostIndex[]> {
  const posts = await getAllBlogPosts()
  return posts.slice(0, limit)
}