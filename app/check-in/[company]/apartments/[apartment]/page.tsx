import { GuestExperience } from '@/components/workspace/guest-experience'
export default function ApartmentPage({
  params,
  searchParams,
}: {
  params: { company: string; apartment: string }
  searchParams: { preview?: string }
}) {
  return (
    <GuestExperience
      companySlug={params.company}
      apartmentSlug={params.apartment}
      preview={searchParams.preview === '1'}
    />
  )
}
