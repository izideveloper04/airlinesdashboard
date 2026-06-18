import { readFileSync, existsSync } from 'fs'
import path from 'path'
import { notFound } from 'next/navigation'
import OfficeForm from '@/components/admin/OfficeForm'

interface Props {
  params: Promise<{ airlineSlug: string; officeSlug: string }>
}

export default async function EditOfficePage({ params }: Props) {
  const { airlineSlug, officeSlug } = await params

  let office = null
  let airlines = []

  try {
    const officePath = path.join(
      process.cwd(), 'data/offices', airlineSlug, `${officeSlug}.json`
    )
    if (!existsSync(officePath)) notFound()
    office = JSON.parse(readFileSync(officePath, 'utf-8'))
  } catch { notFound() }

  try {
    const raw = readFileSync(
      path.join(process.cwd(), 'data/airlines/_index.json'), 'utf-8'
    )
    airlines = JSON.parse(raw)
  } catch {}

  return <OfficeForm mode="edit" initialData={office} airlines={airlines} />
}