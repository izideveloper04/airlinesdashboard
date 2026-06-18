import { readFileSync } from 'fs'
import path from 'path'
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const raw = readFileSync(
      path.join(process.cwd(), 'data/airlines/_index.json'),
      'utf-8'
    )
    return NextResponse.json(JSON.parse(raw))
  } catch {
    return NextResponse.json([])
  }
}