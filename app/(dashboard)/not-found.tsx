import { getTranslations } from '@/lib/i18n/t'
import { NotFoundContent } from '../not-found-content'

// Renders inside the dashboard root layout, which already carries the styles,
// locale and theme; without it notFound() falls through to a bare document.
export default async function DashboardNotFound() {
  const t = await getTranslations()
  return <NotFoundContent t={t.notFoundPage} />
}
