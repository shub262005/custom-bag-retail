import { useMemo, useRef, useState, type ChangeEvent } from 'react'
import { Link } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import {
  Backpack,
  Briefcase,
  Check,
  ChevronLeft,
  ChevronRight,
  Luggage,
  MoveUpRight,
  RotateCcw,
  ShoppingBag,
  Trash2,
  Upload,
  type LucideIcon,
} from 'lucide-react'
import { Button } from '../../../components/ui/Button'
import { Card, CardContent, CardHeader } from '../../../components/ui/Card'
import { BagDesignSummary } from './BagDesignSummary'
import { BagPreview3D } from './BagPreview3D'
import {
  BAG_COLOR_PALETTE,
  BRAND_TEXT_COLORS,
  DEFAULT_BAG_CONFIGURATION,
  type BagColor,
  type BagConfiguration,
  type BagMaterial,
  type BagSize,
  type BagType,
  type BrandTextColor,
  type BrandingPosition,
  type CompartmentCount,
} from './bagConfiguration'
import { calculateBagPrice } from './bagPricing'
import { BAG_TEMPLATES, normalizeConfigurationForTemplate } from './bagTemplates'
import { CustomBagReviewModal } from './CustomBagReviewModal'
import type { CustomBagRequestResponse } from '../customBagRequestApi'
import { formatINR } from '../../../utils/formatters'
import { MY_CUSTOM_BAGS_KEY } from '../useMyCustomBagRequests'

const COLORS = Object.entries(BAG_COLOR_PALETTE) as [BagColor, { label: string; hex: string }][]

const SIZES: { value: BagSize; label: string; tag: string }[] = [
  { value: 'SMALL', label: 'Small', tag: 'Compact' },
  { value: 'MEDIUM', label: 'Medium', tag: 'Standard' },
  { value: 'LARGE', label: 'Large', tag: 'Expanded' },
]

const MATERIALS: { value: BagMaterial; label: string; desc: string }[] = [
  { value: 'POLYESTER', label: 'Polyester', desc: 'Lightweight & weather-ready' },
  { value: 'CANVAS', label: 'Canvas', desc: 'Heavyweight classic duck' },
  { value: 'LEATHER', label: 'Leather', desc: 'Full-grain artisan leather' },
]

const COMPARTMENTS: CompartmentCount[] = [1, 2, 3, 4]

const BAG_MODEL_OPTIONS: {
  value: BagType
  label: string
  subtitle: string
  icon: LucideIcon
}[] = [
  { value: 'BACKPACK', label: 'Classic Backpack', subtitle: '24L · Everyday & School', icon: Backpack },
  { value: 'LAPTOP_BAG', label: 'Laptop Bag', subtitle: '15.6" · Office & Tech', icon: Briefcase },
  { value: 'DUFFEL_BAG', label: 'Duffel Bag', subtitle: '40L · Travel & Gym', icon: Luggage },
  { value: 'TOTE_BAG', label: 'Everyday Tote', subtitle: '18L · Market & Utility', icon: ShoppingBag },
  { value: 'SLING_BAG', label: 'Crossbody Sling', subtitle: '8L · Compact Street', icon: MoveUpRight },
]

const BRANDING_POSITIONS: { value: BrandingPosition; label: string }[] = [
  { value: 'UPPER_FRONT', label: 'Upper Front' },
  { value: 'CENTER', label: 'Center' },
  { value: 'FRONT_POCKET', label: 'Front Pocket' },
]

const TEXT_COLORS = Object.entries(BRAND_TEXT_COLORS) as [
  BrandTextColor,
  { label: string; hex: string },
][]

const MAX_LOGO_SIZE_BYTES = 2 * 1024 * 1024
const SUPPORTED_LOGO_TYPES = new Set(['image/png', 'image/jpeg'])

type DesignerStep = 'model' | 'materials' | 'features' | 'branding'
type ColorPart = 'body' | 'pocket' | 'strap'

const STEPS: { id: DesignerStep; stepNum: string; title: string; subtitle: string }[] = [
  { id: 'model', stepNum: '01', title: 'Silhouette', subtitle: 'Model & Size' },
  { id: 'materials', stepNum: '02', title: 'Materials', subtitle: 'Fabric & Palette' },
  { id: 'features', stepNum: '03', title: 'Structure', subtitle: 'Pockets & Tech' },
  { id: 'branding', stepNum: '04', title: 'Monogram', subtitle: 'Logo & Text' },
]

function readAndValidateLogo(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onerror = () => reject(new Error('The selected image could not be read.'))
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        reject(new Error('The selected image could not be read.'))
        return
      }

      const image = new Image()
      image.onerror = () => reject(new Error('The selected file is not a valid image.'))
      image.onload = () => resolve(reader.result as string)
      image.src = reader.result
    }

    reader.readAsDataURL(file)
  })
}

interface PositionSelectorProps {
  label: string
  value: BrandingPosition
  onChange: (position: BrandingPosition) => void
  positions?: readonly BrandingPosition[]
}

function PositionSelector({
  label,
  value,
  onChange,
  positions = BRANDING_POSITIONS.map((position) => position.value),
}: PositionSelectorProps) {
  return (
    <fieldset>
      <legend className="mb-2 text-xs font-semibold text-slate-700">{label}</legend>
      <div className="grid grid-cols-3 gap-2">
        {BRANDING_POSITIONS.filter((position) => positions.includes(position.value)).map((position) => (
          <button
            key={position.value}
            type="button"
            aria-pressed={value === position.value}
            onClick={() => onChange(position.value)}
            className={`rounded-lg border px-2 py-2 text-xs font-medium transition-colors ${
              value === position.value
                ? 'border-brand-600 bg-brand-50 text-brand-900 font-semibold ring-1 ring-brand-600'
                : 'border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {position.label}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

interface TextColorSwatchesProps {
  value: BrandTextColor
  onChange: (color: BrandTextColor) => void
}

function TextColorSwatches({ value, onChange }: TextColorSwatchesProps) {
  return (
    <fieldset>
      <legend className="mb-2 text-xs font-semibold text-slate-700">Thread / Text Color</legend>
      <div className="flex flex-wrap gap-2.5">
        {TEXT_COLORS.map(([color, details]) => (
          <button
            key={color}
            type="button"
            aria-label={`Text color: ${details.label}`}
            aria-pressed={value === color}
            onClick={() => onChange(color)}
            className={`flex h-8 w-8 items-center justify-center rounded-full border transition-all ${
              value === color
                ? 'border-brand-600 ring-2 ring-brand-600 ring-offset-2'
                : 'border-slate-300 hover:scale-105'
            }`}
            style={{ backgroundColor: details.hex }}
          >
            {value === color && (
              <Check
                className={`h-4 w-4 ${color === 'WHITE' || color === 'YELLOW' ? 'text-slate-900' : 'text-white'}`}
              />
            )}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

interface ToggleRowProps {
  label: string
  description?: string
  checked: boolean
  onChange: (checked: boolean) => void
  enabledLabel?: string
  disabledLabel?: string
}

function ToggleRow({
  label,
  description,
  checked,
  onChange,
  enabledLabel = 'Included',
  disabledLabel = 'None',
}: ToggleRowProps) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white p-3 shadow-2xs">
      <div>
        <span className="block text-xs font-semibold text-slate-800">{label}</span>
        {description && <span className="block text-[11px] text-slate-500 mt-0.5">{description}</span>}
      </div>
      <div className="flex items-center gap-2">
        <span className="text-[11px] font-medium text-slate-500">
          {checked ? enabledLabel : disabledLabel}
        </span>
        <button
          type="button"
          role="switch"
          aria-label={label}
          aria-checked={checked}
          onClick={() => onChange(!checked)}
          className={`relative h-6 w-11 shrink-0 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 ${
            checked ? 'bg-brand-600' : 'bg-slate-300'
          }`}
        >
          <span
            className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow-xs transition-transform ${
              checked ? 'translate-x-5' : 'translate-x-0'
            }`}
          />
        </button>
      </div>
    </div>
  )
}

export function CustomBagDesigner() {
  const queryClient = useQueryClient()
  const [activeStep, setActiveStep] = useState<DesignerStep>('model')
  const [colorPart, setColorPart] = useState<ColorPart>('body')
  const [storedConfiguration, setStoredConfiguration] =
    useState<BagConfiguration>(DEFAULT_BAG_CONFIGURATION)
  const [brandingError, setBrandingError] = useState<string | null>(null)
  const [logoFile, setLogoFile] = useState<File | null>(null)
  const [reviewOpen, setReviewOpen] = useState(false)
  const [submitted, setSubmitted] = useState<CustomBagRequestResponse | null>(null)
  const logoInputRef = useRef<HTMLInputElement>(null)

  const configuration = useMemo(
    () => ({ ...DEFAULT_BAG_CONFIGURATION, ...storedConfiguration }),
    [storedConfiguration],
  )
  const template = BAG_TEMPLATES[configuration.bagType]
  const price = useMemo(() => calculateBagPrice(configuration), [configuration])

  const currentStepIndex = STEPS.findIndex((s) => s.id === activeStep)

  const updateConfiguration = <Key extends keyof BagConfiguration>(
    key: Key,
    value: BagConfiguration[Key],
  ) => {
    setStoredConfiguration((current) => ({
      ...DEFAULT_BAG_CONFIGURATION,
      ...current,
      [key]: value,
    }))
  }

  const handleLogoChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0]
    event.currentTarget.value = ''

    if (!file) return
    if (!SUPPORTED_LOGO_TYPES.has(file.type)) {
      setBrandingError('Choose a PNG, JPG, or JPEG image.')
      return
    }
    if (file.size > MAX_LOGO_SIZE_BYTES) {
      setBrandingError('Logo images must be 2 MB or smaller.')
      return
    }

    try {
      const logoImage = await readAndValidateLogo(file)
      updateConfiguration('logoImage', logoImage)
      setLogoFile(file)
      setBrandingError(null)
    } catch (error) {
      setBrandingError(error instanceof Error ? error.message : 'The logo could not be loaded.')
    }
  }

  const handleReset = () => {
    setStoredConfiguration({
      ...DEFAULT_BAG_CONFIGURATION,
      bagType: configuration.bagType,
      ...template.defaults,
    })
    setBrandingError(null)
    setLogoFile(null)
    if (logoInputRef.current) logoInputRef.current.value = ''
  }

  const handleBagTypeChange = (bagType: BagType) => {
    setStoredConfiguration((current) =>
      normalizeConfigurationForTemplate(
        { ...DEFAULT_BAG_CONFIGURATION, ...current },
        bagType,
      ),
    )
  }

  return (
    <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Left Customization Workbench - Step Guided UI */}
      <Card className="lg:col-span-5 xl:col-span-4 flex flex-col overflow-hidden border border-slate-200/90 shadow-sm">
        {/* Step Navigation Ribbon */}
        <div className="grid grid-cols-4 border-b border-slate-200 bg-slate-50/80 p-1.5 gap-1">
          {STEPS.map((s, idx) => {
            const isActive = activeStep === s.id
            const isDone = currentStepIndex > idx

            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setActiveStep(s.id)}
                className={`flex flex-col items-start px-2.5 py-2 rounded-lg text-left transition-all ${
                  isActive
                    ? 'bg-white text-slate-900 shadow-2xs border border-slate-200/80'
                    : 'text-slate-500 hover:text-slate-800 hover:bg-white/60'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span className={`text-[10px] font-bold ${isActive ? 'text-brand-700' : 'text-slate-400'}`}>
                    {s.stepNum}
                  </span>
                  {isDone && <Check className="h-3 w-3 text-emerald-600" />}
                </div>
                <span className="text-xs font-semibold truncate w-full mt-0.5 leading-tight">
                  {s.title}
                </span>
              </button>
            )
          })}
        </div>

        {/* Step Header */}
        <CardHeader className="py-4 border-b border-slate-100 bg-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-brand-700">
                Step {STEPS[currentStepIndex].stepNum} of 04
              </p>
              <h3 className="font-display text-base font-semibold text-slate-900">
                {STEPS[currentStepIndex].subtitle}
              </h3>
            </div>
            <span className="text-xs font-semibold text-accent-700">
              {template.label}
            </span>
          </div>
        </CardHeader>

        {/* Active Step Content Pane */}
        <CardContent className="flex-1 p-5 space-y-5 bg-white">
          {/* STEP 1: SILHOUETTE & SIZE */}
          {activeStep === 'model' && (
            <div className="space-y-5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-2.5">
                  Select Bag Silhouette
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {BAG_MODEL_OPTIONS.map((option) => {
                    const Icon = option.icon
                    const selected = configuration.bagType === option.value

                    return (
                      <button
                        key={option.value}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => handleBagTypeChange(option.value)}
                        className={`flex items-start gap-3 rounded-xl border p-3 text-left transition-all ${
                          selected
                            ? 'border-brand-600 bg-brand-50/70 text-slate-950 ring-1 ring-brand-600 shadow-2xs'
                            : 'border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                            selected ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <span className="block text-xs font-semibold leading-tight text-slate-900">
                            {option.label}
                          </span>
                          <span className="block text-[11px] text-slate-500 mt-1">
                            {option.subtitle}
                          </span>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="border-t border-slate-100 pt-4">
                <label className="block text-xs font-semibold text-slate-700 mb-2">
                  Select Bag Size
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  {SIZES.map((size) => {
                    const selected = configuration.size === size.value
                    return (
                      <button
                        key={size.value}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => updateConfiguration('size', size.value)}
                        className={`rounded-lg border p-2.5 text-center transition-all ${
                          selected
                            ? 'border-brand-600 bg-brand-50 text-brand-900 font-semibold ring-1 ring-brand-600 shadow-2xs'
                            : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <span className="block text-xs font-semibold text-slate-900">{size.label}</span>
                        <span className="block text-[10px] text-slate-500 mt-0.5">{size.tag}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: MATERIALS & COLOR PALETTE */}
          {activeStep === 'materials' && (
            <div className="space-y-5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-2">
                  Fabric & Craft Material
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {MATERIALS.map((material) => {
                    const selected = configuration.material === material.value
                    return (
                      <button
                        key={material.value}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => updateConfiguration('material', material.value)}
                        className={`rounded-lg border p-2.5 text-center transition-all ${
                          selected
                            ? 'border-brand-600 bg-brand-50 text-brand-900 ring-1 ring-brand-600 shadow-2xs'
                            : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <span className="block text-xs font-semibold text-slate-900">{material.label}</span>
                        <span className="block text-[10px] text-slate-500 mt-0.5 truncate">{material.desc}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="border-t border-slate-100 pt-4">
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-xs font-semibold text-slate-700">Color Palette</span>
                  <span className="text-[11px] text-slate-500 font-medium">
                    Part: <strong className="text-slate-800 uppercase">{colorPart}</strong>
                  </span>
                </div>

                {/* Color Part Switcher Tabs */}
                <div className="flex rounded-lg bg-slate-100 p-1 border border-slate-200 gap-1 mb-4">
                  {(['body', 'pocket', 'strap'] as ColorPart[]).map((part) => {
                    const isCurrent = colorPart === part
                    const activeColorKey =
                      part === 'body'
                        ? configuration.bodyColor
                        : part === 'pocket'
                        ? configuration.pocketColor
                        : configuration.strapColor
                    const activeHex = BAG_COLOR_PALETTE[activeColorKey]?.hex

                    return (
                      <button
                        key={part}
                        type="button"
                        onClick={() => setColorPart(part)}
                        className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-md text-xs font-medium transition-all ${
                          isCurrent
                            ? 'bg-white text-slate-900 shadow-2xs font-semibold'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <span
                          className="h-2.5 w-2.5 rounded-full border border-black/10 shrink-0"
                          style={{ backgroundColor: activeHex }}
                        />
                        <span className="capitalize">{part}</span>
                      </button>
                    )
                  })}
                </div>

                {/* Color Swatch Grid for active part */}
                <div className="grid grid-cols-5 gap-2">
                  {COLORS.map(([color, details]) => {
                    const currentColor =
                      colorPart === 'body'
                        ? configuration.bodyColor
                        : colorPart === 'pocket'
                        ? configuration.pocketColor
                        : configuration.strapColor
                    const selected = currentColor === color

                    return (
                      <button
                        key={color}
                        type="button"
                        aria-label={`${colorPart} color: ${details.label}`}
                        aria-pressed={selected}
                        onClick={() => {
                          if (colorPart === 'body') updateConfiguration('bodyColor', color)
                          else if (colorPart === 'pocket') updateConfiguration('pocketColor', color)
                          else updateConfiguration('strapColor', color)
                        }}
                        className={`flex flex-col items-center gap-1 rounded-lg border p-1.5 text-[10px] font-medium transition-all ${
                          selected
                            ? 'border-brand-600 bg-brand-50 text-brand-900 font-semibold ring-1 ring-brand-600'
                            : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <span
                          className="flex h-6 w-6 items-center justify-center rounded-full border border-black/15 shadow-2xs"
                          style={{ backgroundColor: details.hex }}
                        >
                          {selected && <Check className="h-3 w-3 text-white drop-shadow-xs" />}
                        </span>
                        <span className="truncate w-full text-center">{details.label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: STRUCTURE & POCKETS */}
          {activeStep === 'features' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-2">
                  Compartments
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {COMPARTMENTS.filter((count) =>
                    template.supportedCompartments.includes(count),
                  ).map((count) => {
                    const selected = configuration.compartmentCount === count
                    return (
                      <button
                        key={count}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => updateConfiguration('compartmentCount', count)}
                        className={`rounded-lg border py-2 text-xs font-semibold transition-all ${
                          selected
                            ? 'border-brand-600 bg-brand-50 text-brand-900 ring-1 ring-brand-600 shadow-2xs'
                            : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {count} {count === 1 ? 'Slot' : 'Slots'}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="border-t border-slate-100 pt-3 space-y-2.5">
                <span className="block text-xs font-semibold text-slate-700">Pocket & Utility Options</span>
                {template.supportsFrontPocket && (
                  <ToggleRow
                    label="Front Pocket"
                    description="Convenient front organizer compartment"
                    checked={configuration.frontPocket}
                    onChange={(checked) => updateConfiguration('frontPocket', checked)}
                  />
                )}
                {template.supportsSidePockets && (
                  <ToggleRow
                    label="Side Pockets"
                    description="Water bottle & umbrella elastic pockets"
                    checked={configuration.sidePockets}
                    onChange={(checked) => updateConfiguration('sidePockets', checked)}
                  />
                )}
                {template.supportsLaptopPadding && (
                  <ToggleRow
                    label="Laptop Protection Sleeve"
                    description="Dedicated shock-absorbing padded sleeve"
                    checked={configuration.laptopPadding}
                    onChange={(checked) => updateConfiguration('laptopPadding', checked)}
                  />
                )}
                <ToggleRow
                  label="Water Resistant Treatment"
                  description="Hydrophobic coating against rain and splashes"
                  checked={configuration.waterResistant}
                  onChange={(checked) => updateConfiguration('waterResistant', checked)}
                  enabledLabel="Treated"
                  disabledLabel="Standard"
                />
              </div>
            </div>
          )}

          {/* STEP 4: MONOGRAM & LOGO */}
          {activeStep === 'branding' && (
            <div className="space-y-4">
              {/* Logo Section */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-800">Custom Logo</span>
                  <span className="text-[11px] text-slate-400">PNG / JPEG up to 2 MB</span>
                </div>
                <input
                  ref={logoInputRef}
                  type="file"
                  accept=".png,.jpg,.jpeg,image/png,image/jpeg"
                  onChange={handleLogoChange}
                  className="sr-only"
                />
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant={configuration.logoImage ? 'secondary' : 'primary'}
                    className="flex-1"
                    leftIcon={<Upload className="h-3.5 w-3.5" />}
                    onClick={() => logoInputRef.current?.click()}
                  >
                    {configuration.logoImage ? 'Replace Logo' : 'Upload Logo'}
                  </Button>
                  {configuration.logoImage && (
                    <Button
                      size="sm"
                      variant="ghost"
                      aria-label="Remove logo"
                      leftIcon={<Trash2 className="h-3.5 w-3.5 text-red-600" />}
                      onClick={() => {
                        updateConfiguration('logoImage', null)
                        setLogoFile(null)
                        setBrandingError(null)
                      }}
                    >
                      Remove
                    </Button>
                  )}
                </div>
                {brandingError && (
                  <p role="alert" className="text-xs font-medium text-red-600">
                    {brandingError}
                  </p>
                )}
                {configuration.logoImage && (
                  <PositionSelector
                    label="Logo Placement"
                    value={configuration.logoPosition}
                    onChange={(position) => updateConfiguration('logoPosition', position)}
                    positions={template.supportedBrandingPositions}
                  />
                )}
              </div>

              {/* Text / Monogram Section */}
              <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-3 shadow-2xs">
                <label className="block">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-800">Embroidered Text / Name</span>
                    <span className="text-[10px] text-slate-400">{configuration.customText.length}/24</span>
                  </div>
                  <input
                    type="text"
                    maxLength={24}
                    value={configuration.customText}
                    onChange={(event) =>
                      updateConfiguration(
                        'customText',
                        event.target.value.replace(/\s{2,}/g, ' ').slice(0, 24),
                      )
                    }
                    placeholder="e.g. ROOPAM / SHUBHAM"
                    className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:ring-1 focus:ring-brand-500"
                  />
                </label>

                {configuration.customText.trim() && (
                  <div className="space-y-3 border-t border-slate-100 pt-3">
                    <TextColorSwatches
                      value={configuration.textColor}
                      onChange={(color) => updateConfiguration('textColor', color)}
                    />
                    <PositionSelector
                      label="Text Placement"
                      value={configuration.textPosition}
                      onChange={(position) => updateConfiguration('textPosition', position)}
                      positions={template.supportedBrandingPositions}
                    />
                  </div>
                )}

                {configuration.logoImage &&
                  configuration.customText.trim() &&
                  configuration.logoPosition === configuration.textPosition && (
                    <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] leading-relaxed text-amber-800">
                      Logo and text share a placement slot; the 3D preview offsets them slightly.
                    </p>
                  )}
              </div>
            </div>
          )}
        </CardContent>

        {/* Step Navigation Footer */}
        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50/60 p-3.5">
          {currentStepIndex > 0 ? (
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<ChevronLeft className="h-4 w-4" />}
              onClick={() => setActiveStep(STEPS[currentStepIndex - 1].id)}
            >
              Back
            </Button>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
              onClick={handleReset}
            >
              Reset
            </Button>
          )}

          {currentStepIndex < STEPS.length - 1 ? (
            <Button
              size="sm"
              variant="primary"
              rightIcon={<ChevronRight className="h-4 w-4" />}
              onClick={() => setActiveStep(STEPS[currentStepIndex + 1].id)}
            >
              Next: {STEPS[currentStepIndex + 1].title}
            </Button>
          ) : (
            <Button
              size="sm"
              variant="primary"
              onClick={() => setReviewOpen(true)}
            >
              Review Request
            </Button>
          )}
        </div>
      </Card>

      {/* 3D Canvas Viewport */}
      <div className="lg:col-span-7 xl:col-span-5">
        <BagPreview3D configuration={configuration} />
      </div>

      {/* Order Summary & Pricing */}
      <aside className="lg:col-span-12 xl:col-span-3">
        <BagDesignSummary configuration={configuration} price={price} />
      </aside>

      {/* Review Request Modal */}
      {reviewOpen && (
        <CustomBagReviewModal
          configuration={configuration}
          price={price}
          logoFile={logoFile}
          onClose={() => setReviewOpen(false)}
          onSubmitted={(response) => {
            setSubmitted(response)
            setReviewOpen(false)
            void queryClient.invalidateQueries({ queryKey: MY_CUSTOM_BAGS_KEY })
          }}
        />
      )}

      {/* Submission Confirmation Modal */}
      {submitted && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 text-center shadow-2xl">
            <h2 className="text-xl font-bold text-emerald-700">Request Submitted</h2>
            <p className="mt-2 text-sm text-slate-600">Your design has been sent to the store for review.</p>
            <dl className="mt-5 space-y-2 rounded-lg bg-slate-50 p-4 text-sm">
              <div className="flex justify-between">
                <dt>Request Number</dt>
                <dd className="font-bold">{submitted.requestNumber}</dd>
              </div>
              <div className="flex justify-between">
                <dt>Status</dt>
                <dd className="font-bold">Submitted</dd>
              </div>
              <div className="flex justify-between">
                <dt>Backend Estimated Price</dt>
                <dd className="font-bold text-brand-700">{formatINR(submitted.estimatedPrice)}</dd>
              </div>
            </dl>
            <div className="mt-5 grid gap-2">
              <Link
                to={`/my-custom-bags/${submitted.id}`}
                className="inline-flex items-center justify-center rounded-lg bg-brand-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-brand-700"
              >
                View My Request
              </Link>
              <Button
                variant="secondary"
                className="w-full"
                onClick={() => {
                  setStoredConfiguration(DEFAULT_BAG_CONFIGURATION)
                  setLogoFile(null)
                  setSubmitted(null)
                  setBrandingError(null)
                }}
              >
                Start New Design
              </Button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
