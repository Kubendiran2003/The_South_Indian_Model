import { lazy, Suspense } from 'react'
import App from './App'

const Admin = lazy(() => import('./components/Admin'))
export default function Root() {
  if (!['/admin','/admin/'].includes(window.location.pathname)) return <App/>
  return <Suspense fallback={<p>Loading studio…</p>}><Admin/></Suspense>
}
