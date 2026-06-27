import { type LucideIcon, TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'

interface StatsCardProps {
  title:      string
  value:      string | number
  change?:    number
  icon:       LucideIcon
  color?:     'gold' | 'blue' | 'emerald' | 'red'
  prefix?:    string
  suffix?:    string
}

const COLORS = {
  gold:    { bg: 'bg-gold-50',    icon: 'bg-gold-500',    text: 'text-gold-600' },
  blue:    { bg: 'bg-blue-50',    icon: 'bg-blue-500',    text: 'text-blue-600' },
  emerald: { bg: 'bg-emerald-50', icon: 'bg-emerald-500', text: 'text-emerald-600' },
  red:     { bg: 'bg-red-50',     icon: 'bg-red-500',     text: 'text-red-600' },
}

export default function StatsCard({ title, value, change, icon: Icon, color = 'gold', prefix, suffix }: StatsCardProps) {
  const c = COLORS[color]

  return (
    <Card className="card-premium">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <p className="text-sm text-gray-500 mb-1">{title}</p>
            <p className="text-2xl font-bold text-gray-900">
              {prefix}{value}{suffix}
            </p>
            {change !== undefined && (
              <div className={cn('flex items-center gap-1 mt-1 text-xs font-medium', change > 0 ? 'text-emerald-600' : change < 0 ? 'text-red-500' : 'text-gray-400')}>
                {change > 0 ? (
                  <TrendingUp className="h-3 w-3" />
                ) : change < 0 ? (
                  <TrendingDown className="h-3 w-3" />
                ) : (
                  <Minus className="h-3 w-3" />
                )}
                <span>{Math.abs(change)}% vs last month</span>
              </div>
            )}
          </div>
          <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center', c.icon)}>
            <Icon className="h-6 w-6 text-white" />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
