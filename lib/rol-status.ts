export interface RolStatusPresentation {
  label: string
  badgeClasses: string
}

export const ROL_STATUS: Record<string, RolStatusPresentation> = {
  open: { label: 'Aberto', badgeClasses: 'border-blue-200 bg-blue-100 text-blue-700' },
  checked_out: { label: 'Checkout', badgeClasses: 'border-amber-200 bg-amber-100 text-amber-700' },
  delivered: { label: 'Entregue', badgeClasses: 'border-emerald-200 bg-emerald-100 text-emerald-700' },
}

export function rolStatusPresentation(status: string): RolStatusPresentation {
  return ROL_STATUS[status] ?? { label: status, badgeClasses: 'border-slate-200 bg-slate-100 text-slate-700' }
}
