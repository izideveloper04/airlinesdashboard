import { marked, Renderer } from 'marked'

export function markdownToHtml(markdown: string): string {
  if (!markdown) return ''

  const renderer = new Renderer()

  renderer.heading = function ({ tokens, depth }) {
    const text = this.parser.parseInline(tokens)
    const sizes: Record<number, string> = {
      2: 'text-2xl font-semibold mt-10 mb-4 text-gray-900',
      3: 'text-xl font-medium mt-8 mb-3 text-gray-800',
      4: 'text-lg font-medium mt-6 mb-2 text-gray-800',
    }
    const cls = sizes[depth] || 'text-base font-medium mt-4 mb-2'
    return `<h${depth} class="${cls}">${text}</h${depth}>\n`
  }

  renderer.paragraph = function ({ tokens }) {
    const text = this.parser.parseInline(tokens)
    return `<p class="text-gray-700 leading-7 mb-5">${text}</p>\n`
  }

  renderer.list = function ({ ordered, body }) {
    const tag = ordered ? 'ol' : 'ul'
    const cls = ordered
      ? 'list-decimal list-inside space-y-2 mb-5 pl-2'
      : 'list-disc list-inside space-y-2 mb-5 pl-2'
    return `<${tag} class="${cls}">${body}</${tag}>\n`
  }

  renderer.listitem = function ({ tokens }) {
    const text = this.parser.parseInline(tokens)
    return `<li class="text-gray-700 leading-6">${text}</li>\n`
  }

  renderer.link = function ({ href, title, tokens }) {
    const text = this.parser.parseInline(tokens)
    const target = href?.startsWith('http') ? '_blank' : '_self'
    const titleAttr = title ? ` title="${title}"` : ''
    return `<a href="${href}"${titleAttr} class="text-indigo-600 hover:text-indigo-800 underline underline-offset-2" target="${target}" rel="noopener noreferrer">${text}</a>`
  }

  renderer.strong = function ({ tokens }) {
    const text = this.parser.parseInline(tokens)
    return `<strong class="font-semibold text-gray-900">${text}</strong>`
  }

  return marked(markdown, { renderer }) as string
}