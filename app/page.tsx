import { Workspace, type WorkspaceView } from '@/components/workspace/workspace'
import { GuestExperience } from '@/components/workspace/guest-experience'
export default function RootPage({
  searchParams,
}: {
  searchParams: { view?: string; preview?: string }
}) {
  const domainCompany = process.env.CHECKIN_COMPANY_SLUG
  if (domainCompany)
    return (
      <GuestExperience
        companySlug={domainCompany}
        domainMode
        preview={searchParams.preview === '1'}
      />
    )
  const view = ['overview', 'companies', 'apartments', 'pages'].includes(
    searchParams.view || '',
  )
    ? (searchParams.view as WorkspaceView)
    : 'overview'
  return <Workspace view={view} />
}
