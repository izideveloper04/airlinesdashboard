import { auth } from '@/auth'
import { getAllAirlines } from '@/lib/data/getAirline'
import { getAllOfficePaths } from '@/lib/data/getOffice'
import { getAllBlogPosts } from '@/lib/data/getBlog'
import Link from 'next/link'

export default async function AdminDashboard() {
  const [session, airlines, officePaths, posts] = await Promise.all([
    auth(),
    getAllAirlines(),
    getAllOfficePaths(),
    getAllBlogPosts(),
  ])

  const stats = [
    { label: 'Airlines', value: airlines.length, href: '/admin/airlines', color: 'bg-indigo-50 text-indigo-600', icon: 'M12 19l9 2-9-18-9 18 9-2zm0 0v-8' },
    { label: 'Offices', value: officePaths.length, href: '/admin/offices', color: 'bg-blue-50 text-blue-600', icon: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4' },
    { label: 'Blog Posts', value: posts.length, href: '/admin/blog', color: 'bg-purple-50 text-purple-600', icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' },
    { label: 'Published', value: officePaths.length, href: '/admin/offices', color: 'bg-green-50 text-green-600', icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z' },
  ]

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-gray-900">
          Welcome back, {session?.user?.name || 'Admin'} 👋
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((stat) => (
          <Link key={stat.label} href={stat.href} className="bg-white border border-gray-200 rounded-xl p-5 hover:border-indigo-300 transition-colors">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-gray-500">{stat.label}</span>
              <div className={`w-9 h-9 rounded-lg ${stat.color} flex items-center justify-center`}>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={stat.icon} />
                </svg>
              </div>
            </div>
            <div className="text-3xl font-semibold text-gray-900">{stat.value}</div>
          </Link>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <h2 className="text-sm font-semibold text-gray-700 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { href: '/admin/airlines/new', label: 'New Airline', desc: 'Add a new airline' },
            { href: '/admin/offices/new', label: 'New Office', desc: 'Add office location' },
            { href: '/admin/blog/new', label: 'New Blog Post', desc: 'Write an article' },
          ].map((action) => (
            <Link
              key={action.href}
              href={action.href}
              className="flex items-center gap-3 p-4 border border-gray-200 rounded-xl hover:border-indigo-400 hover:bg-indigo-50 transition-colors group"
            >
              <div className="w-8 h-8 rounded-lg bg-indigo-100 group-hover:bg-indigo-200 flex items-center justify-center text-indigo-600 font-bold text-lg transition-colors">+</div>
              <div>
                <p className="text-sm font-medium text-gray-900">{action.label}</p>
                <p className="text-xs text-gray-400">{action.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}