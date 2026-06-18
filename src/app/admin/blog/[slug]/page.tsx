import { readFileSync } from 'fs'
import path from 'path'
import BlogPostForm from '@/components/admin/BlogPostForm'

interface Props {
  params: Promise<{ slug: string }>
}

export default async function EditBlogPostPage({ params }: Props) {
  const { slug } = await params

  let post = null
  try {
    const raw = readFileSync(
      path.join(process.cwd(), 'data/blog', `${slug}.json`),
      'utf-8'
    )
    post = JSON.parse(raw)
  } catch {}

  return <BlogPostForm mode="edit" initialData={post} />
}