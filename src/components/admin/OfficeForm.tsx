'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

const SERVICES_LIST = [
  'Flight Ticket Booking', 'Flight Ticket Cancellation', 'Ok to Board',
  'Airport Lounges', 'Visa Services', 'Baggage Allowance',
  'Airport Transfers', 'Meet and Greet', 'Duty-Free Allowance',
  'Immigration Services', 'Business Class', 'In-Flight Meals',
  'Missing Luggage', 'Economy Class', 'Delayed Flights',
  'Online Check-in', 'In-Flight Entertainment', 'Valet Parking',
]

interface Props {
  mode: 'new' | 'edit'
  initialData?: any
  airlines: { slug: string; name: string; iataCode: string }[]
}

export default function OfficeForm({ mode, initialData, airlines }: Props) {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')
  const [activeTab, setActiveTab] = useState<'basic' | 'contact' | 'airport' | 'services' | 'fleet' | 'faq' | 'seo'>('basic')

  const emptyForm = {
    slug: '', airlineSlug: '', airlineName: '', fullTitle: '',
    city: '', country: '', countryCode: '', region: '',
    address: '', phone: '', ctaPhone: '', email: '',
    workingHours: '9:00 AM to 5:30 PM', workingDays: 'Monday - Friday',
    website: '', onlineCheckin: '', flightStatus: '', baggageInfo: '',
    isHeadquarters: false, isPublished: true, isFeatured: false,
    mapEmbedUrl: '', mapLat: '', mapLng: '',
    heroImage: '', ogImage: '',
    airport: { name: '', code: '', terminal: '', address: '', phone: '' },
    services: [] as string[],
    fleet: [] as { aircraft: string; inService: number }[],
    faqs: [{ question: '', answer: '' }] as { question: string; answer: string }[],
    socialMedia: { facebook: '', twitter: '', instagram: '', youtube: '', linkedin: '' },
    metaTitle: '', metaDescription: '',
    content: {
      introP1: '', introP2: '', overviewDesc: '', servicesDesc: '',
      airportDesc: '', fleetDesc: '', mapDesc: '', conclusionDesc: '',
    },
  }

  const [form, setForm] = useState(emptyForm)

  useEffect(() => {
    if (mode === 'edit' && initialData) {
      setForm({
        ...emptyForm,
        ...initialData,
        mapLat: initialData.mapLat?.toString() || '',
        mapLng: initialData.mapLng?.toString() || '',
        airport: initialData.airport || emptyForm.airport,
        services: initialData.services || [],
        fleet: initialData.fleet || [],
        faqs: initialData.faqs?.length ? initialData.faqs : emptyForm.faqs,
        socialMedia: { ...emptyForm.socialMedia, ...initialData.socialMedia },
        content: { ...emptyForm.content, ...initialData.content },
      })
    }
  }, [mode, initialData])

  const set = (key: string, val: any) => setForm((f) => ({ ...f, [key]: val }))
  const setNested = (parent: string, key: string, val: any) =>
    setForm((f) => ({ ...f, [parent]: { ...(f as any)[parent], [key]: val } }))

  // Airline select hone pe airlineName auto-fill karo
  const handleAirlineChange = (slug: string) => {
    set('airlineSlug', slug)
    const airline = airlines.find((a) => a.slug === slug)
    if (airline) set('airlineName', airline.name)
  }

  // Title se slug + metaTitle auto-generate karo
  const handleTitleChange = (title: string) => {
    set('fullTitle', title)
    if (mode === 'new') {
      const slug = title.toLowerCase()
        .replace(/[^a-z0-9\s]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
      set('slug', slug)
    }
    if (!form.metaTitle) set('metaTitle', title)
  }

  const toggleService = (s: string) =>
    set('services', form.services.includes(s)
      ? form.services.filter((x) => x !== s)
      : [...form.services, s]
    )

  // Fleet helpers
  const addFleet = () => set('fleet', [...form.fleet, { aircraft: '', inService: 0 }])
  const updateFleet = (i: number, key: 'aircraft' | 'inService', val: any) => {
    const updated = [...form.fleet]
    updated[i] = { ...updated[i], [key]: key === 'inService' ? parseInt(val) || 0 : val }
    set('fleet', updated)
  }
  const removeFleet = (i: number) => set('fleet', form.fleet.filter((_, idx) => idx !== i))

  // FAQ helpers
  const addFaq = () => set('faqs', [...form.faqs, { question: '', answer: '' }])
  const updateFaq = (i: number, key: 'question' | 'answer', val: string) => {
    const updated = [...form.faqs]
    updated[i] = { ...updated[i], [key]: val }
    set('faqs', updated)
  }
  const removeFaq = (i: number) => set('faqs', form.faqs.filter((_, idx) => idx !== i))

  const handleSave = async () => {
    if (!form.fullTitle.trim()) { setError('Full title required'); return }
    if (!form.airlineSlug) { setError('Airline select karo'); return }
    if (!form.slug.trim()) { setError('Slug required'); return }
    if (!form.city.trim()) { setError('City required'); return }

    setSaving(true)
    setError('')

    const cleanedFaqs = form.faqs.filter((f) => f.question.trim() && f.answer.trim())
    const cleanedFleet = form.fleet.filter((f) => f.aircraft.trim())

    try {
      const res = await fetch('/api/admin/save-office', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-token': process.env.NEXT_PUBLIC_ADMIN_TOKEN || '',
        },
        body: JSON.stringify({
          ...form,
          mapLat: form.mapLat ? parseFloat(form.mapLat as string) : undefined,
          mapLng: form.mapLng ? parseFloat(form.mapLng as string) : undefined,
          faqs: cleanedFaqs,
          fleet: cleanedFleet,
        }),
      })

      const data = await res.json()
      if (!res.ok) { setError(data.error || 'Save failed'); return }

      setSaved(true)
      setTimeout(() => router.push('/admin/offices'), 1000)
    } catch {
      setError('Network error — try again')
    } finally {
      setSaving(false)
    }
  }

  const inp = 'w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white text-gray-900'
  const lbl = 'block text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide'

  const tabs = [
    { id: 'basic', label: 'Basic' },
    { id: 'contact', label: 'Contact' },
    { id: 'airport', label: 'Airport' },
    { id: 'services', label: `Services (${form.services.length})` },
    { id: 'fleet', label: `Fleet (${form.fleet.length})` },
    { id: 'faq', label: `FAQs (${form.faqs.filter(f => f.question).length})` },
    { id: 'seo', label: 'SEO' },
  ] as const

  return (
    <div className="max-w-4xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-semibold text-gray-900">
          {mode === 'new' ? 'New Office' : 'Edit Office'}
        </h1>
        <div className="flex gap-3">
          <button onClick={() => router.push('/admin/offices')} className="px-4 py-2 text-sm border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50">Cancel</button>
          <button
            onClick={handleSave}
            disabled={saving || saved}
            className={`px-5 py-2 text-sm font-medium rounded-lg text-white transition-colors ${saved ? 'bg-green-500' : saving ? 'bg-indigo-400' : 'bg-indigo-600 hover:bg-indigo-700'}`}
          >
            {saved ? '✓ Saved!' : saving ? 'Saving…' : mode === 'new' ? 'Create Office' : 'Save Changes'}
          </button>
        </div>
      </div>

      {error && <div className="mb-5 px-4 py-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg">⚠️ {error}</div>}

      {/* Full Title — always visible */}
      <div className="mb-5">
        <input
          type="text"
          value={form.fullTitle}
          onChange={(e) => handleTitleChange(e.target.value)}
          placeholder="Qatar Airways London Office in England"
          className="w-full px-4 py-3 text-lg font-semibold border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
        />
        {form.slug && <p className="mt-1 text-xs text-gray-400">URL: /<span className="text-indigo-500 font-mono">{form.airlineSlug || 'airline'}/{form.slug}</span>/</p>}
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6 flex gap-1 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${
              activeTab === tab.id ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── Basic Tab ── */}
      {activeTab === 'basic' && (
        <div className="grid grid-cols-2 gap-5">
          <div className="col-span-2">
            <label className={lbl}>Airline *</label>
            <select value={form.airlineSlug} onChange={(e) => handleAirlineChange(e.target.value)} className={inp}>
              <option value="">Select airline…</option>
              {airlines.map((a) => <option key={a.slug} value={a.slug}>{a.name} ({a.iataCode})</option>)}
            </select>
          </div>
          <div>
            <label className={lbl}>Slug *</label>
            <input type="text" value={form.slug} onChange={(e) => set('slug', e.target.value)} placeholder="london-office" className={`${inp} font-mono`} readOnly={mode === 'edit'} />
          </div>
          <div>
            <label className={lbl}>City *</label>
            <input type="text" value={form.city} onChange={(e) => set('city', e.target.value)} placeholder="London" className={inp} />
          </div>
          <div>
            <label className={lbl}>Country *</label>
            <input type="text" value={form.country} onChange={(e) => set('country', e.target.value)} placeholder="United Kingdom" className={inp} />
          </div>
          <div>
            <label className={lbl}>Country Code</label>
            <input type="text" value={form.countryCode} onChange={(e) => set('countryCode', e.target.value.toUpperCase())} placeholder="GB" maxLength={2} className={`${inp} uppercase font-mono`} />
          </div>
          <div>
            <label className={lbl}>Region</label>
            <select value={form.region} onChange={(e) => set('region', e.target.value)} className={inp}>
              <option value="">Select region</option>
              {['Asia', 'Europe', 'North America', 'South America', 'Middle East', 'Africa', 'Oceania'].map(r => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <div>
            <label className={lbl}>Hero Image URL</label>
            <input type="text" value={form.heroImage} onChange={(e) => set('heroImage', e.target.value)} placeholder="/images/offices/london.jpg" className={inp} />
          </div>
          <div className="col-span-2 flex gap-6">
            {[['isPublished', 'Published (Live)'], ['isFeatured', 'Featured'], ['isHeadquarters', 'Is Headquarters']].map(([key, label]) => (
              <label key={key} className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={!!(form as any)[key]} onChange={(e) => set(key, e.target.checked)} className="w-4 h-4 accent-indigo-600" />
                <span className="text-sm text-gray-700">{label}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* ── Contact Tab ── */}
      {activeTab === 'contact' && (
        <div className="grid grid-cols-2 gap-5">
          <div className="col-span-2">
            <label className={lbl}>Address</label>
            <textarea value={form.address} onChange={(e) => set('address', e.target.value)} rows={2} placeholder="10-11 Conduit St, London W1S 2QR" className={inp} />
          </div>
          <div>
            <label className={lbl}>Phone</label>
            <input type="text" value={form.phone} onChange={(e) => set('phone', e.target.value)} placeholder="+44 330 024 0104" className={inp} />
          </div>
          <div>
            <label className={lbl}>CTA Phone (displayed prominently)</label>
            <input type="text" value={form.ctaPhone} onChange={(e) => set('ctaPhone', e.target.value)} placeholder="+1-877-294-7147" className={inp} />
          </div>
          <div>
            <label className={lbl}>Email</label>
            <input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} placeholder="office@airline.com" className={inp} />
          </div>
          <div>
            <label className={lbl}>Website</label>
            <input type="url" value={form.website} onChange={(e) => set('website', e.target.value)} placeholder="https://www.airline.com" className={inp} />
          </div>
          <div>
            <label className={lbl}>Working Hours</label>
            <input type="text" value={form.workingHours} onChange={(e) => set('workingHours', e.target.value)} placeholder="9:30 AM to 5:30 PM" className={inp} />
          </div>
          <div>
            <label className={lbl}>Working Days</label>
            <input type="text" value={form.workingDays} onChange={(e) => set('workingDays', e.target.value)} placeholder="Monday - Friday" className={inp} />
          </div>
          <div className="col-span-2">
            <label className={lbl}>Google Maps Embed URL</label>
            <input type="text" value={form.mapEmbedUrl} onChange={(e) => set('mapEmbedUrl', e.target.value)} placeholder="https://www.google.com/maps/embed?pb=..." className={`${inp} font-mono text-xs`} />
          </div>
          <div>
            <label className={lbl}>Latitude</label>
            <input type="number" value={form.mapLat} onChange={(e) => set('mapLat', e.target.value)} placeholder="51.5126" step="any" className={inp} />
          </div>
          <div>
            <label className={lbl}>Longitude</label>
            <input type="number" value={form.mapLng} onChange={(e) => set('mapLng', e.target.value)} placeholder="-0.1441" step="any" className={inp} />
          </div>
          <div><label className={lbl}>Online Check-in URL</label><input type="url" value={form.onlineCheckin} onChange={(e) => set('onlineCheckin', e.target.value)} placeholder="https://..." className={inp} /></div>
          <div><label className={lbl}>Flight Status URL</label><input type="url" value={form.flightStatus} onChange={(e) => set('flightStatus', e.target.value)} placeholder="https://..." className={inp} /></div>
          <div><label className={lbl}>Baggage Info URL</label><input type="url" value={form.baggageInfo} onChange={(e) => set('baggageInfo', e.target.value)} placeholder="https://..." className={inp} /></div>
        </div>
      )}

      {/* ── Airport Tab ── */}
      {activeTab === 'airport' && (
        <div className="grid grid-cols-2 gap-5">
          <div className="col-span-2"><label className={lbl}>Airport Name</label><input type="text" value={form.airport.name} onChange={(e) => setNested('airport', 'name', e.target.value)} placeholder="London Heathrow Airport" className={inp} /></div>
          <div><label className={lbl}>IATA Code</label><input type="text" value={form.airport.code} onChange={(e) => setNested('airport', 'code', e.target.value.toUpperCase())} placeholder="LHR" maxLength={3} className={`${inp} font-mono uppercase`} /></div>
          <div><label className={lbl}>Terminal</label><input type="text" value={form.airport.terminal} onChange={(e) => setNested('airport', 'terminal', e.target.value)} placeholder="Terminal 4" className={inp} /></div>
          <div className="col-span-2"><label className={lbl}>Airport Address</label><input type="text" value={form.airport.address} onChange={(e) => setNested('airport', 'address', e.target.value)} placeholder="Hounslow, United Kingdom" className={inp} /></div>
          <div><label className={lbl}>Airport Phone</label><input type="text" value={form.airport.phone || ''} onChange={(e) => setNested('airport', 'phone', e.target.value)} placeholder="+44 844 335 1801" className={inp} /></div>
        </div>
      )}

      {/* ── Services Tab ── */}
      {activeTab === 'services' && (
        <div>
          <p className="text-sm text-gray-500 mb-4">{form.services.length} services selected</p>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {SERVICES_LIST.map((s) => (
              <label key={s} className={`flex items-center gap-3 px-3 py-2.5 rounded-xl border cursor-pointer transition-colors ${form.services.includes(s) ? 'border-indigo-400 bg-indigo-50' : 'border-gray-200 hover:border-gray-300'}`}>
                <input type="checkbox" checked={form.services.includes(s)} onChange={() => toggleService(s)} className="w-4 h-4 accent-indigo-600 flex-shrink-0" />
                <span className="text-sm text-gray-700">{s}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* ── Fleet Tab ── */}
      {activeTab === 'fleet' && (
        <div>
          <div className="flex justify-between items-center mb-4">
            <p className="text-sm text-gray-500">{form.fleet.length} aircraft types</p>
            <button onClick={addFleet} className="text-sm text-indigo-600 hover:text-indigo-700 font-medium">+ Add Aircraft</button>
          </div>
          <div className="space-y-3">
            {form.fleet.map((f, i) => (
              <div key={i} className="flex gap-3 items-center">
                <input type="text" value={f.aircraft} onChange={(e) => updateFleet(i, 'aircraft', e.target.value)} placeholder="Airbus A350-900" className={`${inp} flex-1`} />
                <input type="number" value={f.inService} onChange={(e) => updateFleet(i, 'inService', e.target.value)} placeholder="34" className={`${inp} w-24`} min={0} />
                <span className="text-xs text-gray-400 whitespace-nowrap">in service</span>
                <button onClick={() => removeFleet(i)} className="text-red-400 hover:text-red-600 p-1">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
            ))}
            {form.fleet.length === 0 && <p className="text-sm text-gray-400 text-center py-8">No aircraft added yet. "+ Add Aircraft" click karo.</p>}
          </div>
        </div>
      )}

      {/* ── FAQ Tab ── */}
      {activeTab === 'faq' && (
        <div>
          <div className="flex justify-between items-center mb-4">
            <p className="text-sm text-gray-500">{form.faqs.filter(f => f.question).length} FAQs</p>
            <button onClick={addFaq} className="text-sm text-indigo-600 hover:text-indigo-700 font-medium">+ Add FAQ</button>
          </div>
          <div className="space-y-4">
            {form.faqs.map((faq, i) => (
              <div key={i} className="border border-gray-200 rounded-xl p-4">
                <div className="flex justify-between mb-2">
                  <span className="text-xs font-semibold text-gray-400">FAQ #{i + 1}</span>
                  {form.faqs.length > 1 && <button onClick={() => removeFaq(i)} className="text-xs text-red-400 hover:text-red-600">Remove</button>}
                </div>
                <input type="text" value={faq.question} onChange={(e) => updateFaq(i, 'question', e.target.value)} placeholder="Question…" className={`${inp} mb-2`} />
                <textarea value={faq.answer} onChange={(e) => updateFaq(i, 'answer', e.target.value)} rows={3} placeholder="Answer…" className={inp} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── SEO Tab ── */}
      {activeTab === 'seo' && (
        <div>
          <div className="mb-5">
            <label className={lbl}>Meta Title</label>
            <input type="text" value={form.metaTitle} onChange={(e) => set('metaTitle', e.target.value)} placeholder="Qatar Airways London Office +1-877-294-7147" className={inp} />
            <p className={`mt-1 text-xs ${form.metaTitle.length > 60 ? 'text-red-500' : 'text-gray-400'}`}>{form.metaTitle.length}/60</p>
          </div>
          <div className="mb-5">
            <label className={lbl}>Meta Description</label>
            <textarea value={form.metaDescription} onChange={(e) => set('metaDescription', e.target.value)} rows={3} placeholder="Find Qatar Airways London office address, phone number..." className={inp} />
            <p className={`mt-1 text-xs ${form.metaDescription.length > 160 ? 'text-red-500' : 'text-gray-400'}`}>{form.metaDescription.length}/160</p>
          </div>
          {form.metaTitle && (
            <div className="p-4 border border-gray-200 rounded-xl bg-white mb-5">
              <p className="text-xs font-semibold text-gray-400 mb-3 uppercase">Google Preview</p>
              <p className="text-blue-700 text-base font-medium">{form.metaTitle}</p>
              <p className="text-green-700 text-xs my-0.5">{process.env.NEXT_PUBLIC_SITE_URL}/{form.airlineSlug}/{form.slug}/</p>
              <p className="text-gray-600 text-sm">{form.metaDescription}</p>
            </div>
          )}
          <div className="mb-5">
            <label className={lbl}>OG Image URL</label>
            <input type="text" value={form.ogImage || ''} onChange={(e) => set('ogImage', e.target.value)} placeholder="/images/offices/london.jpg" className={inp} />
          </div>
        </div>
      )}
    </div>
  )
}