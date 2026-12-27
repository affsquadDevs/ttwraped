import { notFound } from 'next/navigation'

// Keep a custom error page with multiple root layouts in Next.js 14.
export default function MissingPage() {
  notFound()
}
