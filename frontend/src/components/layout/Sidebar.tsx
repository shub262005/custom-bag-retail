import React, { useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  Store,
  Package,
  Boxes,
  FolderTree,
  Tag,
  Warehouse,
  Truck,
  Receipt,
  ShoppingBag,
  CreditCard,
  History,
  Clock,
  Users,
  BarChart3,
  Palette,
  ClipboardList,
  ClipboardCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'

export interface SidebarProps {
  isCollapsed: boolean
  onToggleCollapse: () => void
}

export const Sidebar: React.FC<SidebarProps> = ({ isCollapsed, onToggleCollapse }) => {
  const { user } = useAuth()
  const location = useLocation()
  const isCustomer = user?.role === 'CUSTOMER'
  const isManagement = user?.role === 'ADMIN' || user?.role === 'INVENTORY_MANAGER'

  const [productsOpen, setProductsOpen] = useState(true)
  const [inventoryOpen, setInventoryOpen] = useState(true)
  const [salesOpen, setSalesOpen] = useState(true)

  const isSalesActive = location.pathname.startsWith('/sales')
  const isProductsActive =
    location.pathname.startsWith('/products') ||
    location.pathname.startsWith('/categories') ||
    location.pathname.startsWith('/brands')
  const isInventoryActive = location.pathname.startsWith('/inventory')

  const navItemClass = ({ isActive }: { isActive: boolean }) =>
    `group relative flex items-center ${
      isCollapsed ? 'justify-center p-2' : 'gap-2.5 px-2.5 py-2'
    } text-xs rounded-xl font-medium transition-all duration-150 select-none ${
      isActive
        ? 'bg-accent-500/20 text-amber-200 font-semibold shadow-xs border border-accent-400/45 ring-1 ring-accent-400/25'
        : 'bg-white/[0.035] border border-white/[0.06] text-white/90 hover:bg-white/[0.08] hover:border-white/15 hover:text-white shadow-2xs'
    }`

  const iconTileClass = (isActive: boolean) =>
    `flex h-6 w-6 shrink-0 items-center justify-center rounded-lg transition-all ${
      isActive
        ? 'bg-accent-400/25 border border-accent-400/40 text-amber-200 shadow-2xs'
        : 'bg-white/[0.06] border border-white/[0.08] text-white/70 group-hover:bg-white/[0.12] group-hover:text-white group-hover:border-white/20'
    }`

  const subNavItemClass = ({ isActive }: { isActive: boolean }) =>
    `group flex items-center gap-2 px-2.5 py-1.5 text-xs rounded-lg font-medium transition-all select-none ${
      isActive
        ? 'bg-accent-400/20 text-amber-200 font-semibold border border-accent-400/40 shadow-2xs'
        : 'bg-white/[0.025] border border-white/[0.05] text-sidebar-text/80 hover:bg-white/[0.07] hover:border-white/12 hover:text-white shadow-2xs'
    }`

  const subIconTileClass = (isActive: boolean) =>
    `flex h-5 w-5 shrink-0 items-center justify-center rounded-md transition-all ${
      isActive
        ? 'bg-accent-400/25 text-amber-200'
        : 'bg-white/[0.05] text-white/60 group-hover:text-white group-hover:bg-white/[0.08]'
    }`

  const accordionBtnClass = (isOpen: boolean, isActive: boolean) =>
    `w-full flex items-center justify-between px-2.5 py-2 text-xs rounded-xl font-medium transition-all select-none ${
      isActive
        ? 'bg-accent-500/15 border border-accent-400/35 text-amber-200 shadow-2xs'
        : isOpen
        ? 'bg-white/[0.05] border border-white/[0.1] text-white shadow-2xs'
        : 'bg-white/[0.035] border border-white/[0.06] text-white/85 hover:bg-white/[0.08] hover:border-white/15 hover:text-white shadow-2xs'
    }`

  const sectionHeadingClass =
    'px-2.5 pt-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-sidebar-muted/70 select-none'

  return (
    <aside
      className={`fixed top-0 left-0 bottom-0 z-30 bg-sidebar border-r border-sidebar-line flex flex-col transition-all duration-200 ease-in-out ${
        isCollapsed ? 'w-16' : 'w-64'
      }`}
    >
      {/* Store Branding Header */}
      <Link
        to="/home"
        className="h-14 border-b border-sidebar-line flex items-center px-3.5 shrink-0 hover:bg-white/[0.03] transition-colors cursor-pointer group"
        title="Roopam Store Bag Mall Home"
      >
        <div className="flex items-center gap-3 overflow-hidden w-full">
          <div className="w-8 h-8 rounded-lg bg-white p-1 flex items-center justify-center shrink-0 shadow-sm ring-1 ring-white/10 group-hover:ring-accent-400/40 transition-all">
            <img
              src="/roopam-logo.png"
              alt="Roopam Store Logo"
              className="w-full h-full object-contain"
            />
          </div>
          {!isCollapsed && (
            <div className="min-w-0 flex-1">
              <span className="font-display text-sm font-semibold text-white tracking-tight block leading-tight truncate">
                Roopam Store Bag Mall
              </span>
              <span className="text-[10px] text-accent-300 font-medium tracking-wider uppercase block mt-0.5">
                Since 1967 • Retail POS
              </span>
            </div>
          )}
        </div>
      </Link>

      {/* Navigation List with Sleek Scrollbar */}
      <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-3 sidebar-scroll">
        {/* SECTION: STOREFRONT */}
        <div>
          {!isCollapsed && <p className={sectionHeadingClass}>Storefront</p>}
          <div className="space-y-1 mt-1">
            <NavLink to="/home" className={navItemClass} title="Storefront Home">
              {({ isActive }) => (
                <>
                  <span className={iconTileClass(isActive)}>
                    <Store className="w-3.5 h-3.5" />
                  </span>
                  {!isCollapsed && <span>Storefront Home</span>}
                </>
              )}
            </NavLink>
          </div>
        </div>

        {/* SECTION: OPERATIONS (Staff Only) */}
        {!isCustomer && (
          <div className="pt-2 border-t border-white/[0.06]">
            {!isCollapsed && <p className={sectionHeadingClass}>Operations</p>}
            <div className="space-y-1.5 mt-1">
              <NavLink to="/dashboard" className={navItemClass} title="Dashboard">
                {({ isActive }) => (
                  <>
                    <span className={iconTileClass(isActive)}>
                      <LayoutDashboard className="w-3.5 h-3.5" />
                    </span>
                    {!isCollapsed && <span>Dashboard</span>}
                  </>
                )}
              </NavLink>

              {/* Sales Section Accordion */}
              <div>
                {isCollapsed ? (
                  <NavLink to="/sales/pos" className={navItemClass} title="Sales POS">
                    {({ isActive }) => (
                      <span className={iconTileClass(isActive)}>
                        <ShoppingBag className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </NavLink>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => setSalesOpen(!salesOpen)}
                      className={accordionBtnClass(salesOpen, isSalesActive)}
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border transition-all ${
                            isSalesActive
                              ? 'bg-accent-400/25 border-accent-400/40 text-amber-200'
                              : 'bg-white/[0.06] border-white/[0.08] text-white/70'
                          }`}
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                        </span>
                        <span className="font-medium">Sales</span>
                      </div>
                      <span className="flex h-5 w-5 items-center justify-center rounded bg-white/[0.04] text-white/60">
                        <ChevronDown
                          className={`w-3.5 h-3.5 transition-transform duration-200 ${
                            salesOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </span>
                    </button>
                    {salesOpen && (
                      <div className="pl-4 pr-1 my-1.5 space-y-1 border-l-2 border-white/[0.06] ml-2">
                        <NavLink to="/sales/pos" className={subNavItemClass}>
                          {({ isActive }) => (
                            <>
                              <span className={subIconTileClass(isActive)}>
                                <CreditCard className="w-3 h-3" />
                              </span>
                              <span>POS Checkout</span>
                            </>
                          )}
                        </NavLink>
                        <NavLink to="/sales" end className={subNavItemClass}>
                          {({ isActive }) => (
                            <>
                              <span className={subIconTileClass(isActive)}>
                                <History className="w-3 h-3" />
                              </span>
                              <span>Sales History</span>
                            </>
                          )}
                        </NavLink>
                        <NavLink to="/sales/due-payments" className={subNavItemClass}>
                          {({ isActive }) => (
                            <>
                              <span className={subIconTileClass(isActive)}>
                                <Clock className="w-3 h-3" />
                              </span>
                              <span>Due Payments</span>
                            </>
                          )}
                        </NavLink>
                      </div>
                    )}
                  </>
                )}
              </div>

              <NavLink to="/customers" className={navItemClass} title="Customers">
                {({ isActive }) => (
                  <>
                    <span className={iconTileClass(isActive)}>
                      <Users className="w-3.5 h-3.5" />
                    </span>
                    {!isCollapsed && <span>Customers</span>}
                  </>
                )}
              </NavLink>
            </div>
          </div>
        )}

        {/* SECTION: CATALOG & INVENTORY (Management Only) */}
        {!isCustomer && isManagement && (
          <div className="pt-2 border-t border-white/[0.06]">
            {!isCollapsed && <p className={sectionHeadingClass}>Catalog & Stock</p>}
            <div className="space-y-1.5 mt-1">
              {/* Products Accordion */}
              <div>
                {isCollapsed ? (
                  <NavLink to="/products" className={navItemClass} title="Products">
                    {({ isActive }) => (
                      <span className={iconTileClass(isActive)}>
                        <Package className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </NavLink>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => setProductsOpen(!productsOpen)}
                      className={accordionBtnClass(productsOpen, isProductsActive)}
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border transition-all ${
                            isProductsActive
                              ? 'bg-accent-400/25 border-accent-400/40 text-amber-200'
                              : 'bg-white/[0.06] border-white/[0.08] text-white/70'
                          }`}
                        >
                          <Package className="w-3.5 h-3.5" />
                        </span>
                        <span className="font-medium">Products</span>
                      </div>
                      <span className="flex h-5 w-5 items-center justify-center rounded bg-white/[0.04] text-white/60">
                        <ChevronDown
                          className={`w-3.5 h-3.5 transition-transform duration-200 ${
                            productsOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </span>
                    </button>
                    {productsOpen && (
                      <div className="pl-4 pr-1 my-1.5 space-y-1 border-l-2 border-white/[0.06] ml-2">
                        <NavLink to="/products" end className={subNavItemClass}>
                          {({ isActive }) => (
                            <>
                              <span className={subIconTileClass(isActive)}>
                                <Boxes className="w-3 h-3" />
                              </span>
                              <span>All Products</span>
                            </>
                          )}
                        </NavLink>
                        <NavLink to="/categories" className={subNavItemClass}>
                          {({ isActive }) => (
                            <>
                              <span className={subIconTileClass(isActive)}>
                                <FolderTree className="w-3 h-3" />
                              </span>
                              <span>Categories</span>
                            </>
                          )}
                        </NavLink>
                        <NavLink to="/brands" className={subNavItemClass}>
                          {({ isActive }) => (
                            <>
                              <span className={subIconTileClass(isActive)}>
                                <Tag className="w-3 h-3" />
                              </span>
                              <span>Brands</span>
                            </>
                          )}
                        </NavLink>
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* Inventory Accordion */}
              <div>
                {isCollapsed ? (
                  <NavLink to="/inventory" className={navItemClass} title="Inventory">
                    {({ isActive }) => (
                      <span className={iconTileClass(isActive)}>
                        <Warehouse className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </NavLink>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => setInventoryOpen(!inventoryOpen)}
                      className={accordionBtnClass(inventoryOpen, isInventoryActive)}
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border transition-all ${
                            isInventoryActive
                              ? 'bg-accent-400/25 border-accent-400/40 text-amber-200'
                              : 'bg-white/[0.06] border-white/[0.08] text-white/70'
                          }`}
                        >
                          <Warehouse className="w-3.5 h-3.5" />
                        </span>
                        <span className="font-medium">Inventory</span>
                      </div>
                      <span className="flex h-5 w-5 items-center justify-center rounded bg-white/[0.04] text-white/60">
                        <ChevronDown
                          className={`w-3.5 h-3.5 transition-transform duration-200 ${
                            inventoryOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </span>
                    </button>
                    {inventoryOpen && (
                      <div className="pl-4 pr-1 my-1.5 space-y-1 border-l-2 border-white/[0.06] ml-2">
                        <NavLink to="/inventory" end className={subNavItemClass}>
                          {({ isActive }) => (
                            <>
                              <span className={subIconTileClass(isActive)}>
                                <Boxes className="w-3 h-3" />
                              </span>
                              <span>Stock Overview</span>
                            </>
                          )}
                        </NavLink>
                        <NavLink to="/inventory/history" className={subNavItemClass}>
                          {({ isActive }) => (
                            <>
                              <span className={subIconTileClass(isActive)}>
                                <History className="w-3 h-3" />
                              </span>
                              <span>Transaction History</span>
                            </>
                          )}
                        </NavLink>
                      </div>
                    )}
                  </>
                )}
              </div>

              <NavLink to="/suppliers" className={navItemClass} title="Suppliers">
                {({ isActive }) => (
                  <>
                    <span className={iconTileClass(isActive)}>
                      <Truck className="w-3.5 h-3.5" />
                    </span>
                    {!isCollapsed && <span>Suppliers</span>}
                  </>
                )}
              </NavLink>

              <NavLink to="/purchases" className={navItemClass} title="Purchases">
                {({ isActive }) => (
                  <>
                    <span className={iconTileClass(isActive)}>
                      <Receipt className="w-3.5 h-3.5" />
                    </span>
                    {!isCollapsed && <span>Purchases</span>}
                  </>
                )}
              </NavLink>
            </div>
          </div>
        )}

        {/* SECTION: STUDIO & WORKSHOP */}
        <div className="pt-2 border-t border-white/[0.06]">
          {!isCollapsed && <p className={sectionHeadingClass}>Studio & Craft</p>}
          <div className="space-y-1.5 mt-1">
            {(isCustomer || isManagement) && (
              <NavLink to="/custom-bag" className={navItemClass} title="Custom Bag Studio">
                {({ isActive }) => (
                  <>
                    <span className={iconTileClass(isActive)}>
                      <Palette className="w-3.5 h-3.5 text-accent-400" />
                    </span>
                    {!isCollapsed && <span>Custom Bag Studio</span>}
                  </>
                )}
              </NavLink>
            )}
            {isCustomer && (
              <NavLink to="/my-custom-bags" className={navItemClass} title="My Custom Bag Requests">
                {({ isActive }) => (
                  <>
                    <span className={iconTileClass(isActive)}>
                      <ClipboardList className="w-3.5 h-3.5" />
                    </span>
                    {!isCollapsed && <span>My Requests</span>}
                  </>
                )}
              </NavLink>
            )}
            {user?.role === 'ADMIN' && (
              <NavLink to="/custom-bag-requests" className={navItemClass} title="Custom Bag Requests">
                {({ isActive }) => (
                  <>
                    <span className={iconTileClass(isActive)}>
                      <ClipboardCheck className="w-3.5 h-3.5" />
                    </span>
                    {!isCollapsed && <span>Bag Requests</span>}
                  </>
                )}
              </NavLink>
            )}
          </div>
        </div>

        {/* SECTION: ANALYTICS (Management Only) */}
        {isManagement && (
          <div className="pt-2 border-t border-white/[0.06]">
            {!isCollapsed && <p className={sectionHeadingClass}>Analytics</p>}
            <div className="space-y-1.5 mt-1">
              <NavLink to="/reports" className={navItemClass} title="Reports">
                {({ isActive }) => (
                  <>
                    <span className={iconTileClass(isActive)}>
                      <BarChart3 className="w-3.5 h-3.5" />
                    </span>
                    {!isCollapsed && <span>Reports & Summary</span>}
                  </>
                )}
              </NavLink>
            </div>
          </div>
        )}
      </nav>

      {/* User Info & Collapse Footer */}
      <div className="p-2.5 border-t border-sidebar-line shrink-0 bg-black/20">
        {!isCollapsed && user && (
          <div className="flex items-center gap-2.5 px-2.5 py-2 mb-2 rounded-xl bg-white/[0.04] border border-white/[0.08] shadow-2xs">
            <div className="w-7 h-7 rounded-lg bg-accent-400/25 border border-accent-400/40 text-amber-200 flex items-center justify-center text-xs font-bold shrink-0 shadow-2xs">
              {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-white truncate leading-none">{user.name}</p>
              <p className="text-[10px] text-accent-300/80 truncate leading-none mt-1 capitalize font-medium">
                {user.role ? user.role.toLowerCase().replace('_', ' ') : 'Staff'}
              </p>
            </div>
          </div>
        )}
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className={`w-full flex items-center text-xs text-sidebar-muted hover:text-white bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.06] hover:border-white/15 rounded-xl transition-all shadow-2xs ${
            isCollapsed ? 'justify-center p-2' : 'justify-between px-3 py-2'
          }`}
          title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {!isCollapsed ? (
            <>
              <span className="text-[11px] font-medium text-sidebar-text/80">Collapse Sidebar</span>
              <ChevronLeft className="w-4 h-4" />
            </>
          ) : (
            <ChevronRight className="w-4 h-4" />
          )}
        </button>
      </div>
    </aside>
  )
}
