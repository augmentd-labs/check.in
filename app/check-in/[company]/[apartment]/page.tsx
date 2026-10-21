import { redirect } from 'next/navigation'
export default function ApartmentAlias({
  params,
  searchParams,
}: {
  params: { company: string; apartment: string }
  searchParams: { preview?: string }
}) {
  redirect(
    `/check-in/${encodeURIComponent(params.company)}/apartments/${encodeURIComponent(params.apartment)}${searchParams.preview === '1' ? '?preview=1' : ''}`,
  )
}
