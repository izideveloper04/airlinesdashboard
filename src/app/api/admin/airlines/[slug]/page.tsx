import { readFileSync, existsSync } from 'fs'
import path from 'path'
import { notFound } from 'next/navigation'
import AirlineForm from '@/components/admin/AirlineForm'

interface Props {
  params: Promise<{ slug: string }>
}

export default async function EditAirlinePage({ params }: Props) {
  const { slug } = await params

  let airline = null
  try {
    const filePath = path.join(process.cwd(), 'data/airlines', `${slug}.json`)
    if (!existsSync(filePath)) notFound()
    const raw = readFileSync(filePath, 'utf-8')
    airline = JSON.parse(raw)
  } catch {
    notFound()
  }

  return <AirlineForm mode="edit" initialData={airline} />
}