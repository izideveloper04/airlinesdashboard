'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { generateSlug, calculateReadingTime } from '@/lib/readingTime'

const CATEGORIES = [
  'Safety', 'Airport Guide', 'Travel Tips', 'Airline News',
  'Baggage', 'Check-in', 'Visa', 'General',
]

interface Props {
  mode: 'new' | 'edit'
  initialData?: any
}

export default function BlogPostForm({ mode, initialData }: Props) {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')
  const [activeTab, setActiveTab] = useState<'content' | 'meta' | 'settings'>('content')

  const [form, setForm] = useState({
    slug: '',
    title: '',
    excerpt: '',
    featuredImage: '',
    category: 'General',
    author: 'AirlinesOfficeList',
    publishedAt: new Date().toISOString().split('T')[0],
    readingTime: '3 min',
    content: '',
    metaTitle: '',
    metaDescription: '',
    ogImage: '',
    faqs: [{ question: '', answer: '' }] as { question: string; answer: string }[],
    relatedPosts: [] as string[],
  })

  // Edit mode mein existing data load karo
  useEffect(() => {
    if (mode === 'edit' && initialData) {
      setForm({
        ...initialData,
        faqs: initialData.faqs?.length ? initialData.faqs : [{ question: '', answer: '' }],
        relatedPosts: initialData.relatedPosts || [],
      })
    }
  }, [mode, initialData])

  const set = (key: string, val: any) => setForm((f) => ({ ...f, [key]: val }))

  // Title change hone pe slug aur metaTitle auto-fill karo
  const handleTitleChange = (title: string) => {
    set('title', title)
    if (mode === 'new') {
      set('slug', generateSlug(title))
    }
    if (!form.metaTitle) {
      set('metaTitle', title)
    }
  }

  // Content change pe reading time auto-calculate karo
  const handleContentChange = (content: string) => {
    set('content', content)
    set('readingTime', calculateReadingTime(content))
  }

  // FAQ helpers
  const addFaq = () =>
    set('faqs', [...form.faqs, { question: '', answer: '' }])

  const updateFaq = (i: number, field: 'question' | 'answer', val: string) => {
    const updated = [...form.faqs]
    updated[i] = { ...updated[i], [field]: val }
    set('faqs', updated)
  }

  const removeFaq = (i: number) =>
    set('faqs', form.faqs.filter((_, idx) => idx !== i))

  // Form submit
  const handleSave = async () => {
    if (!form.title.trim()) { setError('Title required'); return }
    if (!form.content.trim()) { setError('Content required'); return }
    if (!form.slug.trim()) { setError('Slug required'); return }

    setSaving(true)
    setError('')

    const cleanedFaqs = form.faqs.filter(
      (f) => f.question.trim() && f.answer.trim()
    )

    try {
      const res = await fetch('/api/admin/save-blog', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-token': process.env.NEXT_PUBLIC_ADMIN_TOKEN || '',
        },
        body: JSON.stringify({ ...form, faqs: cleanedFaqs }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || 'Save failed')
        return
      }

      setSaved(true)
      setTimeout(() => {
        router.push('/admin/blog')
      }, 1000)
    } catch {
      setError('Network error — try again')
    } finally {
      setSaving(false)
    }
  }

  // ── Styles ──
  const inputCls = 'w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white text-gray-900'
  const labelCls = 'block text-xs font-semibold text-gray-600 mb-1.5 uppercase tracking-wide'
  const fieldCls = 'mb-5'

  const tabs = [
    { id: 'content', label: '✍️  Content' },
    { id: 'meta', label: '🔍  SEO Meta' },
    { id: 'settings', label: '⚙️  Settings' },
  ] as const

  return (
    <div className="max-w-4xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">
            {mode === 'new' ? 'New Blog Post' : 'Edit Blog Post'}
          </h1>
          {mode === 'edit' && (
            <p className="text-xs text-gray-400 font-mono mt-1">{form.slug}</p>
          )}
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => router.push('/admin/blog')}
            className="px-4 py-2 text-sm border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving || saved}
            className={`flex items-center gap-2 px-5 py-2 text-sm font-medium rounded-lg text-white transition-colors min-w-28 justify-center ${
              saved
                ? 'bg-green-500'
                : saving
                ? 'bg-indigo-400 cursor-not-allowed'
                : 'bg-indigo-600 hover:bg-indigo-700'
            }`}
          >
            {saved ? (
              <>✓ Saved!</>
            ) : saving ? (
              <>Saving…</>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                </svg>
                {mode === 'new' ? 'Publish Post' : 'Save Changes'}
              </>
            )}
          </button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-5 px-4 py-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg">
          ⚠️ {error}
        </div>
      )}

      {/* Title — always visible */}
      <div className="mb-6">
        <input
          type="text"
          value={form.title}
          onChange={(e) => handleTitleChange(e.target.value)}
          placeholder="Post title…"
          className="w-full px-4 py-3 text-xl font-semibold border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white text-gray-900 placeholder-gray-300"
        />
        {/* Auto-slug preview */}
        {form.slug && (
          <p className="mt-1.5 text-xs text-gray-400">
            URL: /blog/
            <span className="font-mono text-indigo-500">{form.slug}</span>/
          </p>
        )}
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6 flex gap-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
              activeTab === tab.id
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── TAB: Content ── */}
      {activeTab === 'content' && (
        <div>
          {/* Excerpt */}
          <div className={fieldCls}>
            <label className={labelCls}>Excerpt (short description)</label>
            <textarea
              value={form.excerpt}
              onChange={(e) => set('excerpt', e.target.value)}
              placeholder="2-3 sentence summary jo blog listing aur search results mein dikhega…"
              rows={3}
              className={inputCls}
            />
          </div>

          {/* Main Content */}
          <div className={fieldCls}>
            <div className="flex items-center justify-between mb-1.5">
              <label className={labelCls}>Content (Markdown)</label>
              <span className="text-xs text-gray-400">
                📖 {form.readingTime} read
              </span>
            </div>
            <textarea
              value={form.content}
              onChange={(e) => handleContentChange(e.target.value)}
              placeholder={`## Introduction\n\nYahan apna content likho Markdown format mein…\n\n## Section 1\n\n- Point 1\n- Point 2\n\n### Sub-section\n\nParagraph text…`}
              rows={20}
              className={`${inputCls} font-mono text-xs leading-relaxed`}
            />
            {/* Markdown cheatsheet */}
            <div className="mt-2 flex flex-wrap gap-2">
              {[
                ['## H2', '## Heading'],
                ['### H3', '### Sub-heading'],
                ['**bold**', '**bold text**'],
                ['- list', '- item'],
                ['[link](url)', '[text](url)'],
              ].map(([label, insert]) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => set('content', form.content + '\n' + insert)}
                  className="px-2 py-1 text-xs bg-gray-100 hover:bg-indigo-50 hover:text-indigo-600 text-gray-600 rounded font-mono transition-colors"
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* FAQs */}
          <div className={fieldCls}>
            <div className="flex items-center justify-between mb-3">
              <label className={labelCls}>FAQs</label>
              <button
                type="button"
                onClick={addFaq}
                className="text-xs text-indigo-600 hover:text-indigo-700 font-medium flex items-center gap-1"
              >
                + Add FAQ
              </button>
            </div>
            <div className="space-y-4">
              {form.faqs.map((faq, i) => (
                <div key={i} className="border border-gray-200 rounded-xl p-4 bg-gray-50">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-semibold text-gray-500">
                      FAQ #{i + 1}
                    </span>
                    {form.faqs.length > 1 && (
                      <button
                        onClick={() => removeFaq(i)}
                        className="text-xs text-red-400 hover:text-red-600"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={faq.question}
                    onChange={(e) => updateFaq(i, 'question', e.target.value)}
                    placeholder="Question…"
                    className={`${inputCls} mb-2`}
                  />
                  <textarea
                    value={faq.answer}
                    onChange={(e) => updateFaq(i, 'answer', e.target.value)}
                    placeholder="Answer…"
                    rows={3}
                    className={inputCls}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── TAB: SEO ── */}
      {activeTab === 'meta' && (
        <div>
          <div className={fieldCls}>
            <label className={labelCls}>Meta Title</label>
            <input
              type="text"
              value={form.metaTitle}
              onChange={(e) => set('metaTitle', e.target.value)}
              placeholder="Top Safest Airlines to Fly in the US (2026)"
              className={inputCls}
            />
            <p className={`mt-1 text-xs ${form.metaTitle.length > 60 ? 'text-red-500' : 'text-gray-400'}`}>
              {form.metaTitle.length}/60 characters
            </p>
          </div>

          <div className={fieldCls}>
            <label className={labelCls}>Meta Description</label>
            <textarea
              value={form.metaDescription}
              onChange={(e) => set('metaDescription', e.target.value)}
              placeholder="Discover the safest airlines in the US based on FAA audits, safety ratings…"
              rows={3}
              className={inputCls}
            />
            <p className={`mt-1 text-xs ${form.metaDescription.length > 160 ? 'text-red-500' : 'text-gray-400'}`}>
              {form.metaDescription.length}/160 characters
            </p>
          </div>

          {/* Google Preview */}
          {(form.metaTitle || form.metaDescription) && (
            <div className="p-4 border border-gray-200 rounded-xl bg-white">
              <p className="text-xs font-semibold text-gray-400 mb-3 uppercase tracking-wide">
                Google Preview
              </p>
              <p className="text-blue-700 text-base font-medium leading-5 mb-1">
                {form.metaTitle || form.title || 'Post Title'}
              </p>
              <p className="text-green-700 text-xs mb-1">
                {process.env.NEXT_PUBLIC_SITE_URL || 'https://yoursite.com'}/blog/{form.slug}/
              </p>
              <p className="text-gray-600 text-sm leading-5">
                {form.metaDescription || form.excerpt || 'No description set.'}
              </p>
            </div>
          )}

          <div className={`${fieldCls} mt-5`}>
            <label className={labelCls}>OG Image URL</label>
            <input
              type="text"
              value={form.ogImage}
              onChange={(e) => set('ogImage', e.target.value)}
              placeholder="/images/blog/my-post-cover.jpg"
              className={inputCls}
            />
          </div>
        </div>
      )}

      {/* ── TAB: Settings ── */}
      {activeTab === 'settings' && (
        <div>
          <div className="grid grid-cols-2 gap-5">
            <div className={fieldCls}>
              <label className={labelCls}>Slug (URL)</label>
              <input
                type="text"
                value={form.slug}
                onChange={(e) => set('slug', e.target.value)}
                placeholder="top-safest-airlines-2026"
                className={`${inputCls} font-mono`}
                readOnly={mode === 'edit'}
              />
              {mode === 'edit' && (
                <p className="mt-1 text-xs text-amber-500">
                  ⚠️ Edit mode mein slug change nahi kar sakte
                </p>
              )}
            </div>

            <div className={fieldCls}>
              <label className={labelCls}>Category</label>
              <select
                value={form.category}
                onChange={(e) => set('category', e.target.value)}
                className={inputCls}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className={fieldCls}>
              <label className={labelCls}>Author</label>
              <input
                type="text"
                value={form.author}
                onChange={(e) => set('author', e.target.value)}
                placeholder="AirlinesOfficeList"
                className={inputCls}
              />
            </div>

            <div className={fieldCls}>
              <label className={labelCls}>Published Date</label>
              <input
                type="date"
                value={form.publishedAt}
                onChange={(e) => set('publishedAt', e.target.value)}
                className={inputCls}
              />
            </div>

            <div className={fieldCls}>
              <label className={labelCls}>Featured Image URL</label>
              <input
                type="text"
                value={form.featuredImage}
                onChange={(e) => set('featuredImage', e.target.value)}
                placeholder="/images/blog/cover.jpg"
                className={inputCls}
              />
            </div>

            <div className={fieldCls}>
              <label className={labelCls}>Reading Time</label>
              <input
                type="text"
                value={form.readingTime}
                onChange={(e) => set('readingTime', e.target.value)}
                placeholder="Auto-calculated"
                className={inputCls}
              />
              <p className="mt-1 text-xs text-gray-400">
                Content likhne ke baad auto-calculate hota hai
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}