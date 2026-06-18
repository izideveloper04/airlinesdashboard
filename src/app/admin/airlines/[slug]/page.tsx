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
    const airlinePath = path.join(
      process.cwd(), 'data/airlines', `${slug}.json`
    )
    if (!existsSync(airlinePath)) notFound()
    airline = JSON.parse(readFileSync(airlinePath, 'utf-8'))
  } catch {
    notFound()
  }

  return <AirlineForm mode="edit" initialData={airline} />
}
