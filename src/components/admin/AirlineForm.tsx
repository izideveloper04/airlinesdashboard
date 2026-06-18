'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

interface Props {
  mode: 'new' | 'edit'
  initialData?: any
}

export default function AirlineForm({ mode, initialData }: Props) {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    slug: '',
    name: '',
    iataCode: '',
    icaoCode: '',
    logo: '',
    coverImage: '',
    website: '',
    email: '',
    phone: '',
    foundedYear: '',
    alliance: '',
    isFeatured: false,
    headquarters: { address: '', phone: '', email: '' },
    socialMedia: { facebook: '', twitter: '', instagram: '', youtube: '' },
    metaTitle: '',
    metaDescription: '',
  })

  useEffect(() => {
    if (mode === 'edit' && initialData) {
      setForm({
        ...initialData,
        foundedYear: initialData.foundedYear?.toString() || '',
        headquarters: initialData.headquarters || { address: '', phone: '', email: '' },
        socialMedia: initialData.socialMedia || { facebook: '', twitter: '', instagram: '', youtube: '' },
      })
    }
  }, [mode, initialData])

  const set = (key: string, val: any) => setForm((f) => ({ ...f, [key]: val }))
  const setNested = (parent: string, key: string, val: string) =>
    setForm((f) => ({ ...f, [parent]: { ...(f as any)[parent], [key]: val } }))

  const generateSlug = (name: string) =>
    name.toLowerCase().replace(/[^a-z0-9\s]/g, '').replace(/\s+/g, '-')

  const handleNameChange = (name: string) => {
    set('name', name)
    if (mode === 'new') set('slug', generateSlug(name))
    if (!form.metaTitle) set('metaTitle', `${name} Offices Worldwide`)
  }

  const handleSave = async () => {
    if (!form.name.trim()) { setError('Airline name required'); return }
    if (!form.iataCode.trim()) { setError('IATA code required'); return }
    if (!form.slug.trim()) { setError('Slug required'); return }

    setSaving(true)
    setError('')

    try {
      const res = await fetch('/api/admin/save-airline', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-token': process.env.NEXT_PUBLIC_ADMIN_TOKEN || '',
        },
        body: JSON.stringify({
          ...form,
          foundedYear: form.foundedYear ? parseInt(form.foundedYear) : undefined,
        }),
      })

      const data = await res.json()
      if (!res.ok) { setError(data.error || 'Save failed'); return }

      setSaved(true)
      setTimeout(() => router.push('/admin/airlines'), 1000)
    } catch {
      setError('Network error')
    } finally {
      setSaving(false)
    }
  }

  const inp = 'w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white text-gray-900'
  const lbl = 'block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide'
  const fld = 'mb-5'

  return (
    <div className="max-w-3xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-semibold text-gray-900">
          {mode === 'new' ? 'New Airline' : `Edit: ${form.name}`}
        </h1>
        <div className="flex gap-3">
          <button
            onClick={() => router.push('/admin/airlines')}
            className="px-4 py-2 text-sm border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving || saved}
            className={`px-5 py-2 text-sm font-medium rounded-lg text-white transition-colors ${
              saved ? 'bg-green-500' : saving ? 'bg-indigo-400' : 'bg-indigo-600 hover:bg-indigo-700'
            }`}
          >
            {saved ? '✓ Saved!' : saving ? 'Saving…' : mode === 'new' ? 'Create Airline' : 'Save Changes'}
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-5 px-4 py-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg">
          ⚠️ {error}
        </div>
      )}

      {/* Basic Info */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 mb-5">
        <h2 className="text-sm font-semibold text-gray-700 mb-4 pb-2 border-b">Basic Information</h2>
        <div className="grid grid-cols-2 gap-5">
          <div className="col-span-2">
            <label className={lbl}>Airline Name *</label>
            <input type="text" value={form.name} onChange={(e) => handleNameChange(e.target.value)} placeholder="Qatar Airways" className={inp} />
          </div>
          <div>
            <label className={lbl}>Slug (URL) *</label>
            <input type="text" value={form.slug} onChange={(e) => set('slug', e.target.value)} placeholder="qatar-airways" className={`${inp} font-mono`} readOnly={mode === 'edit'} />
          </div>
          <div>
            <label className={lbl}>IATA Code *</label>
            <input type="text" value={form.iataCode} onChange={(e) => set('iataCode', e.target.value.toUpperCase())} placeholder="QR" maxLength={2} className={`${inp} font-mono uppercase`} />
          </div>
          <div>
            <label className={lbl}>ICAO Code</label>
            <input type="text" value={form.icaoCode} onChange={(e) => set('icaoCode', e.target.value.toUpperCase())} placeholder="QTR" maxLength={4} className={`${inp} font-mono uppercase`} />
          </div>
          <div>
            <label className={lbl}>Founded Year</label>
            <input type="number" value={form.foundedYear} onChange={(e) => set('foundedYear', e.target.value)} placeholder="1993" className={inp} />
          </div>
          <div>
            <label className={lbl}>Alliance</label>
            <select value={form.alliance} onChange={(e) => set('alliance', e.target.value)} className={inp}>
              <option value="">None</option>
              <option value="oneworld">Oneworld</option>
              <option value="star-alliance">Star Alliance</option>
              <option value="skyteam">SkyTeam</option>
            </select>
          </div>
          <div>
            <label className={lbl}>Website</label>
            <input type="url" value={form.website} onChange={(e) => set('website', e.target.value)} placeholder="https://www.airline.com" className={inp} />
          </div>
          <div>
            <label className={lbl}>Email</label>
            <input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} placeholder="info@airline.com" className={inp} />
          </div>
          <div>
            <label className={lbl}>Phone</label>
            <input type="text" value={form.phone} onChange={(e) => set('phone', e.target.value)} placeholder="+974 4144 5555" className={inp} />
          </div>
          <div>
            <label className={lbl}>Logo URL</label>
            <input type="text" value={form.logo} onChange={(e) => set('logo', e.target.value)} placeholder="/images/airlines/airline.png" className={inp} />
          </div>
          <div className="col-span-2 flex items-center gap-3">
            <input type="checkbox" id="isFeatured" checked={form.isFeatured} onChange={(e) => set('isFeatured', e.target.checked)} className="w-4 h-4 accent-indigo-600" />
            <label htmlFor="isFeatured" className="text-sm text-gray-700">Featured airline (homepage pe dikhega)</label>
          </div>
        </div>
      </div>

      {/* Headquarters */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 mb-5">
        <h2 className="text-sm font-semibold text-gray-700 mb-4 pb-2 border-b">Headquarters</h2>
        <div className="grid grid-cols-2 gap-5">
          <div className="col-span-2">
            <label className={lbl}>HQ Address</label>
            <input type="text" value={form.headquarters.address} onChange={(e) => setNested('headquarters', 'address', e.target.value)} placeholder="Qatar Airways Tower, Doha, Qatar" className={inp} />
          </div>
          <div>
            <label className={lbl}>HQ Phone</label>
            <input type="text" value={form.headquarters.phone} onChange={(e) => setNested('headquarters', 'phone', e.target.value)} placeholder="+974 4144 5555" className={inp} />
          </div>
          <div>
            <label className={lbl}>HQ Email</label>
            <input type="email" value={form.headquarters.email} onChange={(e) => setNested('headquarters', 'email', e.target.value)} placeholder="hq@airline.com" className={inp} />
          </div>
        </div>
      </div>

      {/* Social Media */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 mb-5">
        <h2 className="text-sm font-semibold text-gray-700 mb-4 pb-2 border-b">Social Media</h2>
        <div className="grid grid-cols-2 gap-5">
          {(['facebook', 'twitter', 'instagram', 'youtube'] as const).map((platform) => (
            <div key={platform}>
              <label className={lbl}>{platform.charAt(0).toUpperCase() + platform.slice(1)}</label>
              <input type="url" value={form.socialMedia[platform]} onChange={(e) => setNested('socialMedia', platform, e.target.value)} placeholder={`https://www.${platform}.com/airline`} className={inp} />
            </div>
          ))}
        </div>
      </div>

      {/* SEO */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 mb-5">
        <h2 className="text-sm font-semibold text-gray-700 mb-4 pb-2 border-b">SEO</h2>
        <div className={fld}>
          <label className={lbl}>Meta Title</label>
          <input type="text" value={form.metaTitle} onChange={(e) => set('metaTitle', e.target.value)} placeholder="Qatar Airways Offices Worldwide" className={inp} />
          <p className={`mt-1 text-xs ${form.metaTitle.length > 60 ? 'text-red-500' : 'text-gray-400'}`}>{form.metaTitle.length}/60</p>
        </div>
        <div>
          <label className={lbl}>Meta Description</label>
          <textarea value={form.metaDescription} onChange={(e) => set('metaDescription', e.target.value)} rows={3} placeholder="Find all Qatar Airways office locations..." className={inp} />
          <p className={`mt-1 text-xs ${form.metaDescription.length > 160 ? 'text-red-500' : 'text-gray-400'}`}>{form.metaDescription.length}/160</p>
        </div>
      </div>
    </div>
  )
}