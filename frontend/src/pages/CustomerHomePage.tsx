import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Backpack,
  Box,
  Briefcase,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Layers,
  MapPin,
  Palette,
  Phone,
  Shapes,
  Store,
  Tag,
  Type,
  Upload,
} from 'lucide-react'
import heroImage from '../assets/storefront-hero.jpg'
import heroTravel from '../assets/hero-travel.jpg'
import heroAccessories from '../assets/hero-accessories.jpg'
import heroRainwear from '../assets/hero-rainwear.jpg'
import { storefrontApi } from '../api/storefrontApi'
import { storefrontConfig } from '../config/storefrontConfig'
import { useAuth } from '../hooks/useAuth'

const heroSlides = [
  { src: heroImage, alt: 'Backpacks and a travel duffel arranged in a bright studio', label: 'Bags & backpacks', detail: 'Work · School · Everyday' },
  { src: heroTravel, alt: 'Cabin and medium trolley luggage with a travel duffel', label: 'Travel collection', detail: 'Trolleys · Luggage · Duffels' },
  { src: heroAccessories, alt: 'Leather wallets, belt, purses and handbags', label: 'Everyday accessories', detail: 'Wallets · Belts · Purses' },
  { src: heroRainwear, alt: 'Red and navy rainwear displayed with a compact poncho', label: 'Monsoon essentials', detail: 'Raincoats · Jackets · Ponchos' },
]

const brandLogoByName: Record<string, string> = {
  'american tourister': '/brands/american-tourister.webp',
  skybags: '/brands/skybags.svg',
  wildcraft: '/brands/wildcraft.png',
  safari: '/brands/safari.png',
  vip: '/brands/vip.png',
  zeel: '/brands/zeel.png',
  duckback: '/brands/duckback.webp',
}

function DesignLink({ children, className }: { children: React.ReactNode; className: string }) {
  const { user } = useAuth()
  const canDesign = user?.role === 'CUSTOMER' || user?.role === 'ADMIN' || user?.role === 'INVENTORY_MANAGER'

  if (canDesign) return <Link to="/custom-bag" className={className}>{children}</Link>
  if (user) return <Link to="/dashboard" className={className}>Return to dashboard</Link>
  return <Link to="/login" state={{ from: { pathname: '/custom-bag' } }} className={className}>{children}</Link>
}

function DataMessage({ children }: { children: React.ReactNode }) {
  return <p className="col-span-full rounded-lg border border-slate-200 bg-white px-5 py-6 text-center text-sm text-slate-600">{children}</p>
}

function BrandMark({ name }: { name: string }) {
  const logo = brandLogoByName[name.toLowerCase()]
  if (!logo) return <Tag className="h-8 w-8 text-slate-500" aria-hidden="true" />
  return <img src={logo} alt="" className="h-10 w-36 object-contain" loading="lazy" />
}

export function CustomerHomePage() {
  const [activeHeroSlide, setActiveHeroSlide] = useState(0)
  const brandsQuery = useQuery({ queryKey: ['storefront', 'brands'], queryFn: storefrontApi.getBrands })
  const categoriesQuery = useQuery({ queryKey: ['storefront', 'categories'], queryFn: storefrontApi.getCategories })

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const interval = window.setInterval(() => {
      setActiveHeroSlide((current) => (current + 1) % heroSlides.length)
    }, 5000)
    return () => window.clearInterval(interval)
  }, [])

  return (
    <>
      <section id="visit" className="relative scroll-mt-24 border-b border-slate-200 bg-slate-50 bg-[radial-gradient(ellipse_at_top_right,rgba(123,45,59,0.06),transparent_60%)] py-12 text-slate-900 sm:py-16" aria-labelledby="owner-intro-title">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div>
            <p className="text-xs font-semibold text-brand-700">In-Store Discovery</p>
            <h1 id="owner-intro-title" className="mt-2 font-display text-3xl font-semibold leading-tight tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
              {storefrontConfig.storeName}
            </h1>
            <p className="mt-2 text-xs font-medium text-accent-700">{storefrontConfig.establishedText}</p>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-600 sm:text-base sm:leading-7">
              {storefrontConfig.storeName} is a physical retail shop in Solapur where customers can explore trusted luggage brands, compare products in person, and consult on custom bag requests. {storefrontConfig.tagline}
            </p>

            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <div className="flex gap-3 rounded-xl border border-slate-200/90 bg-white p-4 shadow-2xs transition-colors hover:border-brand-200">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-medium text-slate-500">Address</p>
                    {storefrontConfig.mapsUrl && (
                      <a
                        href={storefrontConfig.mapsUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-md border border-brand-200 bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-700 transition-colors hover:bg-brand-100 hover:text-brand-900 shrink-0"
                        title="Open shop location in Google Maps"
                      >
                        <MapPin className="h-3 w-3" />
                        <span>Open in Maps</span>
                      </a>
                    )}
                  </div>
                  {storefrontConfig.address ? (
                    <a
                      href={storefrontConfig.mapsUrl || '#'}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-1 block text-sm font-medium text-slate-900 hover:text-brand-700 transition-colors leading-snug"
                      title="Open shop location in Google Maps"
                    >
                      {storefrontConfig.address}
                    </a>
                  ) : (
                    <p className="mt-1 text-sm text-slate-600">Contact the store for location details</p>
                  )}
                </div>
              </div>

              <div className="flex gap-3 rounded-xl border border-slate-200/90 bg-white p-4 shadow-2xs transition-colors hover:border-brand-200">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                  <Phone className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-500">Phone</p>
                  {storefrontConfig.phone ? (
                    <a href={`tel:${storefrontConfig.phone}`} className="mt-1 block text-sm font-medium text-slate-900 hover:text-brand-700 transition-colors">
                      {storefrontConfig.phone}
                    </a>
                  ) : (
                    <p className="mt-1 text-sm text-slate-600">Contact details being confirmed</p>
                  )}
                </div>
              </div>

              <div className="flex gap-3 rounded-xl border border-slate-200/90 bg-white p-4 shadow-2xs transition-colors hover:border-brand-200 sm:col-span-2 lg:col-span-1">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                  <Clock className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-500">Opening hours</p>
                  <p className="mt-1 text-sm text-slate-700">{storefrontConfig.businessHours ?? 'Contact the store for opening hours'}</p>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <DesignLink className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-700 px-5 py-2.5 text-sm font-medium text-white shadow-xs hover:bg-brand-800 transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500">
                Design Your Bag <ArrowRight className="h-4 w-4" />
              </DesignLink>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-slate-200 bg-white py-14 sm:py-16" aria-labelledby="product-showcase-title">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-brand-700">Explore the collection</p>
            <h2 id="product-showcase-title" className="mt-2 font-display text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              Products for every journey
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Browse bags, trolleys, wallets, belts, purses and rainwear available through the store.
            </p>
          </div>
          <div className="mx-auto mt-8 max-w-5xl">
            <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-900 shadow-sm sm:h-[480px]" role="region" aria-roledescription="carousel" aria-label="Store product highlights">
              <div className="relative aspect-video overflow-hidden sm:absolute sm:inset-0 sm:aspect-auto">
                {heroSlides.map((slide, index) => (
                  <img
                    key={slide.label}
                    src={slide.src}
                    alt={index === activeHeroSlide ? slide.alt : ''}
                    aria-hidden={index !== activeHeroSlide}
                    className={`absolute inset-0 h-full w-full object-contain object-center transition-opacity duration-700 sm:object-cover ${index === activeHeroSlide ? 'opacity-100' : 'opacity-0'}`}
                    fetchPriority={index === 0 ? 'high' : 'auto'}
                  />
                ))}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent sm:from-slate-950/70" />
                <div className="absolute right-4 top-4 flex gap-1.5 rounded-md bg-slate-900/60 px-2 py-1.5 backdrop-blur-xs sm:right-6 sm:top-6">
                  {heroSlides.map((slide, index) => (
                    <button
                      key={slide.label}
                      type="button"
                      onClick={() => setActiveHeroSlide(index)}
                      className={`h-1.5 rounded-full transition-all ${index === activeHeroSlide ? 'w-5 bg-white' : 'w-1.5 bg-white/40 hover:bg-white/70'}`}
                      aria-label={`Show ${slide.label}`}
                      aria-current={index === activeHeroSlide ? 'true' : undefined}
                    />
                  ))}
                </div>
              </div>
              <div className="relative z-10 flex items-center justify-between gap-3 border-t border-slate-200 bg-white p-3 sm:absolute sm:bottom-6 sm:left-6 sm:right-6 sm:items-end sm:border-0 sm:bg-transparent sm:p-0">
                <div className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white/95 px-4 py-2.5 text-slate-900 shadow-xs sm:flex-none">
                  <p className="text-xs font-semibold text-brand-700">{heroSlides[activeHeroSlide].label}</p>
                  <p className="mt-0.5 text-xs text-slate-600 sm:text-sm font-medium">{heroSlides[activeHeroSlide].detail}</p>
                </div>
                <div className="flex shrink-0 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setActiveHeroSlide((activeHeroSlide - 1 + heroSlides.length) % heroSlides.length)}
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 shadow-2xs hover:bg-slate-50 transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500"
                    aria-label="Previous product image"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveHeroSlide((activeHeroSlide + 1) % heroSlides.length)}
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 shadow-2xs hover:bg-slate-50 transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500"
                    aria-label="Next product image"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-slate-200 bg-slate-50 py-12" aria-labelledby="categories-title">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 id="categories-title" className="font-display text-xl font-semibold text-slate-900">Explore our categories</h2>
          <p className="mt-1 text-sm text-slate-600">Discover our store categories. Visit us to check current product availability.</p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            {categoriesQuery.isLoading && <DataMessage>Loading store categories…</DataMessage>}
            {categoriesQuery.isError && <DataMessage>Category information is temporarily unavailable.</DataMessage>}
            {categoriesQuery.data?.length === 0 && <DataMessage>No active storefront categories are currently listed.</DataMessage>}
            {categoriesQuery.data?.map(category => (
              <span key={category.id} className="rounded-xl border border-slate-200/90 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-2xs transition-colors hover:border-brand-200 hover:text-brand-800">
                {category.name}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="overflow-hidden border-b border-slate-200 bg-white py-14 sm:py-16" aria-labelledby="brands-title">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-brand-700">Names you know</p>
            <h2 id="brands-title" className="mt-2 font-display text-2xl font-semibold tracking-tight text-slate-900">Popular Brands Available</h2>
            <p className="mt-1 text-sm text-slate-600">Discover established luggage and bag labels available through our physical store.</p>
          </div>
          <div className="storefront-brand-marquee mt-8 py-2">
            {brandsQuery.isLoading && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {Array.from({ length: 8 }, (_, index) => <div key={index} className="h-20 animate-pulse rounded-lg bg-slate-100" />)}
              </div>
            )}
            {brandsQuery.isError && <DataMessage>Brand information is temporarily unavailable. Please try again when you visit the store.</DataMessage>}
            {brandsQuery.data?.length === 0 && <DataMessage>No active storefront brands are currently listed.</DataMessage>}
            {!!brandsQuery.data?.length && (
              <div className="space-y-3">
                {[
                  brandsQuery.data.slice(0, Math.ceil(brandsQuery.data.length / 2)),
                  brandsQuery.data.slice(Math.ceil(brandsQuery.data.length / 2)),
                ].filter((row) => row.length > 0).map((row, rowIndex) => (
                  <div key={rowIndex} className={`storefront-brand-track flex w-max ${rowIndex === 1 ? 'storefront-brand-track--reverse' : ''}`}>
                    {[false, true].map((duplicate) => (
                      <div key={String(duplicate)} className="flex gap-3 pr-3" aria-hidden={duplicate || undefined}>
                        {row.map((brand) => (
                          <div
                            key={`${duplicate}-${brand.id}`}
                            tabIndex={duplicate ? -1 : 0}
                            aria-label={duplicate ? undefined : brand.name}
                            className="group/brand relative flex h-20 w-44 shrink-0 cursor-default items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white px-4 shadow-2xs hover:border-slate-300 hover:bg-slate-50 transition-colors sm:w-52"
                          >
                            <BrandMark name={brand.name} />
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="border-b border-brand-950 bg-brand-950 py-14 text-white sm:py-16" aria-labelledby="custom-title">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div>
            <p className="text-xs font-semibold text-accent-400 uppercase tracking-wide">Bespoke Orders</p>
            <h2 id="custom-title" className="mt-2 font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              Create a Bag That&apos;s Yours
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-300 sm:text-base">
              Choose a style, shape the details and preview your idea in 3D before sending it to the store for review.
            </p>
            <ul className="mt-6 grid gap-x-6 gap-y-3 text-sm font-medium text-slate-300 sm:grid-cols-2">
              {['Choose a bag style', 'Customize colors & material', 'Add pockets & features', 'Upload a logo', 'Add personalized text', 'Preview your design in 3D'].map((feature) => (
                <li key={feature} className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 text-accent-400 shrink-0" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
            <DesignLink className="mt-8 inline-flex items-center justify-center gap-2 rounded-lg bg-accent-400 px-5 py-2.5 text-sm font-semibold text-brand-950 shadow-xs hover:bg-accent-300 transition-colors">
              Open 3D Bag Designer <ArrowRight className="h-4 w-4" />
            </DesignLink>
          </div>
          <div className="relative mx-auto w-full max-w-md rounded-xl border border-brand-800/80 bg-brand-900/60 p-6 shadow-md">
            <div className="flex items-center justify-between border-b border-brand-800/80 pb-3">
              <span className="text-xs font-medium text-accent-300">Design Features</span>
              <span className="text-xs text-slate-400">Interactive 3D</span>
            </div>
            <div className="mt-5 flex items-center justify-center rounded-lg border border-brand-800 bg-brand-900/80 py-8">
              <Backpack className="h-24 w-24 stroke-[1.25] text-slate-200" aria-hidden="true" />
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs text-slate-300">
              <div className="rounded-lg border border-brand-800/60 bg-brand-900/40 p-2"><Palette className="mx-auto mb-1.5 h-4 w-4 text-accent-400" />Color</div>
              <div className="rounded-lg border border-brand-800/60 bg-brand-900/40 p-2"><Layers className="mx-auto mb-1.5 h-4 w-4 text-accent-400" />Material</div>
              <div className="rounded-lg border border-brand-800/60 bg-brand-900/40 p-2"><Shapes className="mx-auto mb-1.5 h-4 w-4 text-accent-400" />Features</div>
              <div className="rounded-lg border border-brand-800/60 bg-brand-900/40 p-2"><Upload className="mx-auto mb-1.5 h-4 w-4 text-accent-400" />Logo</div>
              <div className="rounded-lg border border-brand-800/60 bg-brand-900/40 p-2"><Type className="mx-auto mb-1.5 h-4 w-4 text-accent-400" />Text</div>
              <div className="rounded-lg border border-brand-800/60 bg-brand-900/40 p-2"><Box className="mx-auto mb-1.5 h-4 w-4 text-accent-400" />3D view</div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-14 sm:py-16" aria-labelledby="why-title">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-brand-700">Why Roopam</p>
            <h2 id="why-title" className="mt-2 font-display text-2xl font-semibold tracking-tight text-slate-900">Personal service and trusted bags</h2>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              [Tag, 'Trusted Bag Brands', 'Multiple established labels available through one physical store.'],
              [Briefcase, 'Bags for Different Needs', 'Travel, school, laptop and everyday accessory categories.'],
              [Palette, 'Custom Bag Design', 'Build a personalized request with our interactive 3D designer.'],
              [Store, 'Physical Store Support', 'Visit the store for assistance and final design confirmation.'],
            ].map(([Icon, title, text]) => {
              const FeatureIcon = Icon as typeof Tag
              return (
                <article key={title as string} className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs hover:border-slate-300 transition-colors">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                    <FeatureIcon className="h-4 w-4" />
                  </span>
                  <h3 className="mt-3.5 text-sm font-semibold text-slate-900">{title as string}</h3>
                  <p className="mt-1 text-xs leading-5 text-slate-600">{text as string}</p>
                </article>
              )
            })}
          </div>
        </div>
      </section>
    </>
  )
}
