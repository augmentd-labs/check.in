import { GuestExperience } from '@/components/workspace/guest-experience'
export default function CompanyPage({
  params,
  searchParams,
}: {
  params: { company: string }
  searchParams: { preview?: string }
}) {
  return (
    <GuestExperience
      companySlug={params.company}
      preview={searchParams.preview === '1'}
    />
  )
}
