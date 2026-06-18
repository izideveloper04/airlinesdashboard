import { readFileSync } from 'fs'
import path from 'path'
import OfficeForm from '@/components/admin/OfficeForm'

export default function NewOfficePage() {
  let airlines = []
  try {
    const raw = readFileSync(
      path.join(process.cwd(), 'data/airlines/_index.json'),
      'utf-8'
    )
    airlines = JSON.parse(raw)
  } catch {}

  return <OfficeForm mode="new" airlines={airlines} />
}