import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { ClipboardList, Home, LayoutDashboard, LogOut, MapPin, Menu, Palette, X } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { storefrontConfig } from '../../config/storefrontConfig'

const navClass = ({ isActive }: { isActive: boolean }) =>
  `inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition-all duration-150 select-none ${
    isActive
      ? 'bg-brand-700 text-white shadow-sm shadow-brand-950/20'
      : 'text-slate-700 hover:text-brand-800 hover:bg-white hover:shadow-2xs'
  }`

export function CustomerLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const isCustomer = user?.role === 'CUSTOMER'
  const canDesign = !user || isCustomer || user.role === 'ADMIN' || user.role === 'INVENTORY_MANAGER'
  const isHome = location.pathname === '/home'

  const closeMenu = () => setMobileOpen(false)
  const handleLogout = () => {
    logout()
    closeMenu()
    navigate('/home', { replace: true })
  }

  return (
    <div className="storefront-theme min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
          <Link to="/home" className="flex min-w-0 items-center gap-3" onClick={closeMenu}>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-white p-1 shadow-2xs">
              <img src="/roopam-logo.png" alt="Roopam Store Logo" className="h-full w-full object-contain" />
            </span>
            <span className="min-w-0">
              <span className="block truncate font-display text-base font-semibold text-slate-900 leading-tight">
                {storefrontConfig.storeName}
              </span>
              <span className="block text-xs font-medium text-accent-700">
                {storefrontConfig.establishedText}
              </span>
            </span>
          </Link>

          <nav
            className="hidden items-center gap-1.5 rounded-2xl border border-slate-200/90 bg-slate-100/90 p-1 shadow-2xs md:flex"
            aria-label="Customer navigation"
          >
            <NavLink to="/home" className={navClass}>
              <Home className="h-4 w-4" />
              <span>Home</span>
            </NavLink>
            {canDesign && (
              <NavLink to="/custom-bag" className={navClass}>
                <Palette className="h-4 w-4" />
                <span>Custom Bag</span>
              </NavLink>
            )}
            {isCustomer && (
              <NavLink to="/my-custom-bags" className={navClass}>
                <ClipboardList className="h-4 w-4" />
                <span>My Requests</span>
              </NavLink>
            )}
          </nav>

          <div className="hidden items-center gap-2.5 md:flex">
            {user ? (
              <>
                {!isCustomer && (
                  <Link
                    to="/dashboard"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-brand-200 bg-brand-50/90 px-3.5 py-2 text-xs sm:text-sm font-semibold text-brand-700 shadow-2xs hover:bg-brand-700 hover:text-white hover:border-brand-700 hover:shadow-xs transition-all"
                    title="Open Staff POS & Management Dashboard"
                  >
                    <LayoutDashboard className="h-3.5 w-3.5" />
                    <span>Staff Dashboard</span>
                  </Link>
                )}
                <div className="flex items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50/90 px-3 py-1.5 text-xs sm:text-sm font-medium text-slate-700 shadow-2xs">
                  <div className="flex h-5 w-5 items-center justify-center rounded-full bg-accent-200 text-accent-900 font-bold text-[10px]">
                    {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                  </div>
                  <span className="max-w-36 truncate font-medium text-slate-800">{user.name}</span>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-xl border border-slate-200/80 bg-white p-2 text-slate-500 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 transition-colors shadow-2xs"
                  aria-label="Log out"
                  title="Log out"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 hover:text-slate-900 transition-colors"
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  className="rounded-xl bg-brand-700 px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-sm shadow-brand-950/15 hover:bg-brand-800 transition-colors"
                >
                  Create account
                </Link>
              </>
            )}
          </div>

          <button type="button" className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 md:hidden" onClick={() => setMobileOpen((open) => !open)} aria-expanded={mobileOpen} aria-controls="customer-mobile-menu" aria-label="Toggle navigation">
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {mobileOpen && (
          <div id="customer-mobile-menu" className="border-t border-slate-200 bg-white px-4 py-4 shadow-md md:hidden">
            <nav className="mx-auto flex max-w-7xl flex-col gap-1.5" aria-label="Mobile customer navigation">
              <NavLink to="/home" className={navClass} onClick={closeMenu}>
                <Home className="h-4 w-4" />
                <span>Home</span>
              </NavLink>
              {canDesign && (
                <NavLink to="/custom-bag" className={navClass} onClick={closeMenu}>
                  <Palette className="h-4 w-4" />
                  <span>Custom Bag Designer</span>
                </NavLink>
              )}
              {isCustomer && (
                <NavLink to="/my-custom-bags" className={navClass} onClick={closeMenu}>
                  <ClipboardList className="h-4 w-4" />
                  <span>My Requests</span>
                </NavLink>
              )}
              <div className="mt-3 flex items-center gap-2 border-t border-slate-200 pt-3">
                {user ? (
                  <>
                    {!isCustomer && (
                      <Link
                        to="/dashboard"
                        onClick={closeMenu}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-brand-200 bg-brand-50 px-3 py-2 text-center text-sm font-semibold text-brand-700"
                      >
                        <LayoutDashboard className="h-3.5 w-3.5" />
                        <span>Staff Dashboard</span>
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex-1 rounded-xl bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800"
                    >
                      Log out
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      onClick={closeMenu}
                      className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-center text-sm font-medium text-slate-700"
                    >
                      Log in
                    </Link>
                    <Link
                      to="/register"
                      onClick={closeMenu}
                      className="flex-1 rounded-xl bg-brand-700 px-3 py-2 text-center text-sm font-semibold text-white shadow-xs"
                    >
                      Register
                    </Link>
                  </>
                )}
              </div>
            </nav>
          </div>
        )}
      </header>

      <main className={isHome ? '' : 'mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8'}>
        <Outlet />
      </main>

      <footer className="border-t border-brand-950 bg-brand-950 text-slate-200">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1.4fr_1fr] lg:px-8">
          <div>
            <p className="font-display text-lg font-semibold text-white">{storefrontConfig.storeName}</p>
            <p className="mt-2 max-w-md text-sm leading-6 text-slate-300">{storefrontConfig.tagline}</p>
            {storefrontConfig.address && (
              <p className="mt-3 text-sm text-slate-300">
                {storefrontConfig.mapsUrl ? (
                  <a
                    href={storefrontConfig.mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-white underline-offset-2 hover:underline transition-colors"
                    title="Open shop location in Google Maps"
                  >
                    <MapPin className="h-4 w-4 shrink-0 text-accent-400" />
                    <span>{storefrontConfig.address}</span>
                  </a>
                ) : (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 shrink-0 text-accent-400" />
                    <span>{storefrontConfig.address}</span>
                  </span>
                )}
              </p>
            )}
          </div>
          <div>
            <p className="text-xs font-semibold text-accent-400 uppercase tracking-wide">Customer links</p>
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium">
              <Link to="/home" className="hover:text-white transition-colors">Home</Link>
              {canDesign && <Link to="/custom-bag" className="hover:text-white transition-colors">Custom Bag Designer</Link>}
              {isCustomer && <Link to="/my-custom-bags" className="hover:text-white transition-colors">My Requests</Link>}
            </div>
          </div>
        </div>
        <div className="border-t border-brand-900/60 px-4 py-4 text-center text-xs text-slate-400">
          © {new Date().getFullYear()} {storefrontConfig.storeName}. In-store discovery and custom bag requests.
        </div>
      </footer>
    </div>
  )
}
