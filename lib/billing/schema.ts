import { z } from 'zod'
import { COUNTRY_CODES } from '@/lib/countries'
const text = z.string().trim().max(200)
export const BillingSchema = z.object({
  business: z.boolean().default(false),
  company: text.default(''), contactName: text.default(''), vat: text.default(''), companyId: text.default(''),
  street: text.default(''), city: text.default(''), postalCode: text.default(''), country: z.string().default(''),
  includeGuestNames: z.boolean().default(false), guestNames: z.array(text.min(1)).max(50).default([]),
}).superRefine((value, ctx) => {
  if (value.business) {
    for (const key of ['company','contactName','vat','companyId','street','city','postalCode','country'] as const) {
      if (!value[key]) ctx.addIssue({code: 'custom', path: [key], message: `Billing ${key} is required`})
    }
    if (!COUNTRY_CODES.includes(value.country)) ctx.addIssue({code:'custom',path:['country'],message:'Select a valid billing country'})
  }
  if (value.includeGuestNames && !value.guestNames.length) ctx.addIssue({code:'custom',path:['guestNames'],message:'Enter the guest names to include on the invoice'})
}).transform(v => ({...v, ...(!v.business ? {company:'',contactName:'',vat:'',companyId:'',street:'',city:'',postalCode:'',country:''} : {}), guestNames:v.includeGuestNames ? v.guestNames : []}))
export type InvoiceBilling = z.infer<typeof BillingSchema> & { customerName: string; customerEmail: string }
export function invoiceBilling(value: unknown): InvoiceBilling | null {
  if (!value || typeof value !== 'object') return null
  const v = value as Record<string, unknown>
  const parsed = BillingSchema.safeParse(v)
  return parsed.success && typeof v.customerName === 'string' && typeof v.customerEmail === 'string'
    ? {...parsed.data, customerName:v.customerName, customerEmail:v.customerEmail} : null
}
