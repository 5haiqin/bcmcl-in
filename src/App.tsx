import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { MotionConfig } from 'framer-motion'
import { ScrollManager } from './components/SiteChrome'
import Home from './pages/home/Home'

const Admission = lazy(() => import('./pages/Admission'))
const StudentPortal = lazy(() => import('./pages/student/StudentPortal'))
const AdminPanel = lazy(() => import('./pages/admin/AdminPanel'))
const NotFound = lazy(() => import('./pages/NotFound'))

function PageFallback() {
  return <div className="min-h-dvh bg-canvas" aria-busy="true" />
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
    <BrowserRouter>
      <ScrollManager />
      <Suspense fallback={<PageFallback />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/admission" element={<Admission />} />
          <Route path="/student" element={<StudentPortal />} />
          <Route path="/admin" element={<AdminPanel />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
    </MotionConfig>
  )
}
