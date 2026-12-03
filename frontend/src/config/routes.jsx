import LandingPage from '../pages/LandingPage'
import AuthPage from '../pages/AuthPage'
import PricingPage from '../pages/PricingPage'
import DashboardPage from '../pages/DashboardPage'
import ResearchPage from '../pages/ResearchPage'
import DraftPage from '../pages/DraftPage'
import ProfilePage from '../pages/ProfilePage'

export const PUBLIC_ROUTES = [
  { path: '/', element: <LandingPage />, label: 'Home' },
  { path: '/login', element: <AuthPage key="login" initialMode="sign_in" />, label: 'Login' },
  { path: '/signup', element: <AuthPage key="signup" initialMode="sign_up" />, label: 'Sign up' },
]

export const SHARED_ROUTES = [
  { path: '/pricing', element: <PricingPage />, label: 'Pricing' },
]

export const PROTECTED_ROUTES = [
  { path: '/dashboard', element: <DashboardPage />, label: 'Dashboard' },
  { path: '/research', element: <ResearchPage />, label: 'Research' },
  { path: '/draft', element: <DraftPage />, label: 'Drafting' },
  { path: '/profile', element: <ProfilePage />, label: 'Profile' },
]
