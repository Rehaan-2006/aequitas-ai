import { BrowserRouter, Route, Routes } from 'react-router-dom'
import AppShell from './components/AppShell'
import ProtectedRoute from './components/ProtectedRoute'
import PublicLayout from './components/PublicLayout'
import SessionAwareLayout from './components/SessionAwareLayout'
import { ToastProvider } from './components/Toast'
import { PROTECTED_ROUTES, PUBLIC_ROUTES, SHARED_ROUTES } from './config/routes'
import { AuthProvider } from './lib/auth'
import { WorkspaceProvider } from './lib/workspace'
import NotFoundPage from './pages/NotFoundPage'

export default function App() {
  return (
    <AuthProvider>
      <WorkspaceProvider>
        <ToastProvider>
          <BrowserRouter>
            <Routes>
              <Route element={<PublicLayout />}>
                {PUBLIC_ROUTES.map((route) => (
                  <Route key={route.path} path={route.path} element={route.element} />
                ))}
              </Route>

              <Route element={<SessionAwareLayout />}>
                {SHARED_ROUTES.map((route) => (
                  <Route key={route.path} path={route.path} element={route.element} />
                ))}
                <Route path="*" element={<NotFoundPage />} />
              </Route>

              <Route
                element={
                  <ProtectedRoute>
                    <AppShell />
                  </ProtectedRoute>
                }
              >
                {PROTECTED_ROUTES.map((route) => (
                  <Route key={route.path} path={route.path} element={route.element} />
                ))}
              </Route>
            </Routes>
          </BrowserRouter>
        </ToastProvider>
      </WorkspaceProvider>
    </AuthProvider>
  )
}
