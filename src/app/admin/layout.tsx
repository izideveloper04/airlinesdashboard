import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import AdminSidebar from '@/components/admin/AdminSidebar'

export const metadata = {
  title: 'Admin Panel — Airline Office Directory',
  robots: 'noindex, nofollow',  // Search engines se hide karo
}

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth()

  // Login page pe layout apply mat karo
  // Login page apna khud ka layout use karti hai

  return (
    <div className="flex min-h-screen bg-gray-100">
      <AdminSidebar user={session?.user} />
      <main className="flex-1 overflow-auto">
        <div className="p-8">
          {children}
        </div>
      </main>
    </div>
  )
}