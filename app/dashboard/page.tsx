import { redirect } from 'next/navigation'
import LinksDashboard from '@/components/custom/LinksDashboard'
import { getCurrentUser } from '@/lib/session'
import { pageMetadata } from '@/lib/site'
import { ShortUserService } from '@/service/shortUrlService'

export const metadata = pageMetadata({ title: 'Dashboard', path: '/dashboard', index: false })

export const dynamic = 'force-dynamic'

export default async function Dashboard() {
    const user = await getCurrentUser()
    if (!user) redirect('/login')

    const links = await ShortUserService.listForUser(user.id)

    // "now" comes from the server so relative times read the same before and after hydration
    return <LinksDashboard links={links} now={Date.now()} />
}
