import { notFound } from 'next/navigation'
import { GuestExperience } from '@/components/workspace/guest-experience'
export default function DomainApartmentPage({
  params,
  searchParams,
}: {
  params: { apartment: string }
  searchParams: { preview?: string }
}) {
  const companySlug = process.env.CHECKIN_COMPANY_SLUG
  if (!companySlug) notFound()
  return (
    <GuestExperience
      companySlug={companySlug}
      apartmentSlug={params.apartment}
      preview={searchParams.preview === '1'}
      domainMode
    />
  )
}
