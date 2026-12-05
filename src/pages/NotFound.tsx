import { Link } from 'react-router-dom'
import { SiteLayout } from '../components/SiteChrome'

export default function NotFound() {
  return (
    <SiteLayout>
      <div className="shell py-16 sm:py-24">
        <p className="mono text-sm text-amber">404</p>
        <h1 className="mt-2 text-[2.2rem] sm:text-[3rem]">This page is not on the shelf.</h1>
        <p className="mt-3 max-w-lg text-ink-soft">The link may be old. Choose where you meant to go:</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/" className="btn btn-primary">Home</Link>
          <Link to="/admission" className="btn btn-secondary">Admission &amp; Fees</Link>
          <Link to="/student" className="btn btn-secondary">Student Portal</Link>
          <Link to="/admin" className="btn btn-secondary">Admin Panel</Link>
        </div>
      </div>
    </SiteLayout>
  )
}
