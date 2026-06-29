import { cn } from '@/lib/utils'

const COLORS = [
  'bg-red-500', 'bg-orange-500', 'bg-amber-500', 'bg-emerald-500',
  'bg-teal-500', 'bg-cyan-500', 'bg-blue-500', 'bg-indigo-500',
  'bg-violet-500', 'bg-purple-500', 'bg-pink-500', 'bg-rose-500'
]

function getColorFromName(name) {
  if (!name) return COLORS[0]
  const hash = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
  return COLORS[hash % COLORS.length]
}

function getInitial(name) {
  if (!name) return '?'
  return name.charAt(0).toUpperCase()
}

export default function Avatar({ name, size = 'md', className }) {
  const sizeClasses = {
    xs: 'h-5 w-5 text-[10px]',
    sm: 'h-7 w-7 text-xs',
    md: 'h-9 w-9 text-sm',
    lg: 'h-12 w-12 text-lg',
    xl: 'h-16 w-16 text-2xl',
  }

  return (
    <div
      className={cn(
        'rounded-full flex items-center justify-center font-semibold text-white shrink-0',
        getColorFromName(name),
        sizeClasses[size] || sizeClasses.md,
        className
      )}
      aria-label={name}
    >
      {getInitial(name)}
    </div>
  )
}

export { getColorFromName, getInitial }
