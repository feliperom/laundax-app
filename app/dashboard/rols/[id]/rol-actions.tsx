'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { CheckCircleIcon, PrinterIcon, ArrowPathIcon } from '@heroicons/react/24/solid'
import { completeRol } from './actions'
import { PAYMENT_METHOD_OPTIONS } from '@/lib/payments'
import type { PaymentFormData } from '@/lib/validations/rol'

export function RolActions({ rolId, status }: { rolId: string; status: string }) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [open, setOpen] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState<PaymentFormData['payment_method']>('pix')
  const [error, setError] = useState('')

  const handlePrint = () => {
    window.open(`/print/rols/${rolId}`, '_blank')
  }

  const handleComplete = () => {
    startTransition(async () => {
      setError('')
      const res = await completeRol(rolId, paymentMethod)
      if (res?.error) {
        setError(res.error)
      } else {
        setOpen(false)
        router.refresh()
      }
    })
  }

  return (
    <div className="flex gap-3">
      <Button variant="outline" onClick={handlePrint} className="border-slate-300 text-slate-700 hover:bg-slate-100 font-semibold rounded-lg transition-all shadow-sm">
        <PrinterIcon className="h-5 w-5 mr-1.5" /> Imprimir
      </Button>

      {status !== 'delivered' && (
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger
            render={
              <Button className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-lg transition-all shadow-sm" />
            }
          >
            <CheckCircleIcon className="h-5 w-5 mr-1.5" /> Entregar / Receber
          </DialogTrigger>
          <DialogContent className="sm:max-w-md bg-card">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold text-foreground">Finalizar Rol</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              {error && <p className="text-sm font-medium text-red-600 bg-red-50 p-2 rounded-lg">{error}</p>}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-600">Forma de Pagamento</label>
                <div className="grid grid-cols-2 gap-2">
                  {PAYMENT_METHOD_OPTIONS.map((pm) => (
                    <button
                      key={pm.id}
                      onClick={() => setPaymentMethod(pm.id)}
                      className={`px-4 py-2 text-sm font-bold rounded-lg border transition-all ${
                        paymentMethod === pm.id
                          ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-emerald-300'
                      }`}
                    >
                      {pm.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setOpen(false)} disabled={isPending} className="border-slate-300 text-slate-700 font-semibold rounded-lg">Cancelar</Button>
              <Button onClick={handleComplete} disabled={isPending} className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-lg">
                {isPending ? <><ArrowPathIcon className="h-4 w-4 mr-2 animate-spin" /> Registrando...</> : 'Confirmar Recebimento'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}
