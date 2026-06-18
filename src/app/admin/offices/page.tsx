'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

interface OfficeEntry {
  slug: string
  airlineSlug: string
  airlineName: string
  fullTitle: string
  city: string
  country: string
  isPublished: boolean
  isFeatured: boolean
  updatedAt: string
}

export default function AdminOfficesPage() {
  const [offices, setOffices] = useState<OfficeEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterAirline, setFilterAirline] = useState('')
  const [airlines, setAirlines] = useState<{ slug: string; name: string }[]>([])
  const [deleting, setDeleting] = useState<string | null>(null)

  useEffect(() => {
    Promise.all([
      fetch('/api/admin/offices').then((r) => r.json()),
      fetch('/api/admin/airlines').then((r) => r.json()),
    ]).then(([officesData, airlinesData]) => {
      setOffices(officesData)
      setAirlines(airlinesData)
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  const filtered = offices.filter((o) => {
    const q = search.toLowerCase()
    const matchSearch =
      o.fullTitle.toLowerCase().includes(q) ||
      o.city.toLowerCase().includes(q) ||
      o.country.toLowerCase().includes(q)
    const matchAirline = !filterAirline || o.airlineSlug === filterAirline
    return matchSearch && matchAirline
  })

  const handleDelete = async (airlineSlug: string, officeSlug: string, title: string) => {
    if (!confirm(`"${title}" delete karna chahte ho?`)) return

    setDeleting(`${airlineSlug}-${officeSlug}`)
    const res = await fetch('/api/admin/delete-office', {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-token': process.env.NEXT_PUBLIC_ADMIN_TOKEN || '',
      },
      body: JSON.stringify({ airlineSlug, officeSlug }),
    })

    if (res.ok) {
      setOffices((prev) => prev.filter((o) => !(o.airlineSlug === airlineSlug && o.slug === officeSlug)))
    } else {
      alert('Delete failed')
    }
    setDeleting(null)
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Offices</h1>
          <p className="text-sm text-gray-500 mt-1">{offices.length} offices total</p>
        </div>
        <Link
          href="/admin/offices/new"
          className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          New Office
        </Link>
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-5">
        <div className="relative flex-1">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, city, country..."
            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
          />
        </div>
        <select
          value={filterAirline}
          onChange={(e) => setFilterAirline(e.target.value)}
          className="px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white min-w-40"
        >
          <option value="">All Airlines</option>
          {airlines.map((a) => (
            <option key={a.slug} value={a.slug}>{a.name}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="grid grid-cols-12 gap-4 px-5 py-3 bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase tracking-wide">
          <span className="col-span-4">Title</span>
          <span className="col-span-2">Airline</span>
          <span className="col-span-2">Location</span>
          <span className="col-span-1">Status</span>
          <span className="col-span-1">Updated</span>
          <span className="col-span-2 text-right">Actions</span>
        </div>

        {loading && <div className="text-center py-12 text-gray-400 text-sm">Loading offices...</div>}
        {!loading && filtered.length === 0 && <div className="text-center py-12 text-gray-400 text-sm">No offices found</div>}

        {filtered.map((office, i) => (
          <div
            key={`${office.airlineSlug}-${office.slug}`}
            className={`grid grid-cols-12 gap-4 px-5 py-4 items-center ${i < filtered.length - 1 ? 'border-b border-gray-100' : ''} hover:bg-gray-50`}
          >
            <div className="col-span-4">
              <p className="text-sm font-medium text-gray-900 line-clamp-1">{office.fullTitle}</p>
              <p className="text-xs text-gray-400 font-mono mt-0.5">{office.slug}</p>
            </div>
            <div className="col-span-2 text-sm text-gray-500">{office.airlineName}</div>
            <div className="col-span-2 text-sm text-gray-500">{office.city}, {office.country}</div>
            <div className="col-span-1">
              <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                office.isPublished ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-600'
              }`}>
                {office.isPublished ? 'Live' : 'Draft'}
              </span>
            </div>
            <div className="col-span-1 text-xs text-gray-400">{office.updatedAt}</div>
            <div className="col-span-2 flex justify-end gap-2">
              <a
                href={`/${office.airlineSlug}/${office.slug}/`}
                target="_blank"
                rel="noopener noreferrer"
                className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </a>
              <Link
                href={`/admin/offices/${office.airlineSlug}/${office.slug}`}
                className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </Link>
              <button
                onClick={() => handleDelete(office.airlineSlug, office.slug, office.fullTitle)}
                disabled={deleting === `${office.airlineSlug}-${office.slug}`}
                className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-40"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}