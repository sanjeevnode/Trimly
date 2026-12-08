import { redirect } from 'next/navigation'
import ProfileSettings from '@/components/custom/ProfileSettings'
import { getCurrentUser } from '@/lib/session'
import { ShortUserService } from '@/service/shortUrlService'
import { UserAuthType } from '@/types/user'

export const dynamic = 'force-dynamic'

export default async function Profile() {
    const user = await getCurrentUser()
    if (!user) redirect('/login')

    const links = await ShortUserService.listForUser(user.id)
    const since = new Intl.DateTimeFormat('en', { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(
        new Date(user.createdAt)
    )

    return (
        <ProfileSettings
            account={{
                name: user.name,
                email: user.email,
                google: user.authType === UserAuthType.GOOGLE,
                since,
            }}
            stats={{
                links: links.length,
                clicks: links.reduce((sum, link) => sum + link.clicked, 0),
            }}
        />
    )
}
