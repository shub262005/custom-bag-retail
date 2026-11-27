import React from 'react'
import { Card } from './Card'

export interface StatCardProps {
  title: string
  value: string | number
  icon?: React.ReactNode
  subtitle?: string
  trend?: {
    value: string
    isPositive?: boolean
  }
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon,
  subtitle,
  trend,
}) => {
  return (
    <Card className="p-5 transition-colors hover:border-slate-300/90">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-500">
            {title}
          </p>
          <h4 className="text-2xl font-semibold tabular-nums tracking-tight text-slate-900 mt-1.5">{value}</h4>
        </div>
        {icon && (
          <div className="p-2.5 bg-slate-50 border border-slate-200/70 text-slate-600 rounded-xl shrink-0">
            {icon}
          </div>
        )}
      </div>
      {(subtitle || trend) && (
        <div className="mt-3 flex items-center gap-2 text-xs">
          {trend && (
            <span
              className={`font-semibold ${
                trend.isPositive ? 'text-emerald-600' : 'text-red-600'
              }`}
            >
              {trend.value}
            </span>
          )}
          {subtitle && <span className="text-slate-500">{subtitle}</span>}
        </div>
      )}
    </Card>
  )
}
