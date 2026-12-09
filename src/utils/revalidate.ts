import { createHash, timingSafeEqual } from 'crypto'

/**
 * Shared revalidate route for Next.js frontends on Craft CMS, called by the
 * next-revalidate plugin (authentiqagency/craft-next-revalidate).
 *
 * q-core doesn't depend on a Next.js version, so the project passes in its own
 * revalidateTag / revalidatePath:
 *
 *   // src/app/api/revalidate/route.js
 *   import { revalidatePath, revalidateTag } from 'next/cache'
 *   import { createRevalidateHandler } from '@core/utils/revalidate'
 *
 *   export const POST = createRevalidateHandler({
 *       revalidatePath,
 *       revalidateTag,
 *       getPagePath: ({ uri }) => `/de/${uri}`
 *   })
 *
 * Body: { "token": "...", "sender": { "siteId": 1, "uri": "blog/post" } }
 *
 * Always expires the Craft data cache (tag). With a known page only that path
 * is purged, so the editor sees the change on the next reload, every other
 * page refreshes in the background on its next visit. Without a page
 * (navigation, assets, globals, several pages) all pages are purged.
 */

export type RevalidateSender = {
    siteId?: number
    uri?: string
}

export type RevalidateOptions = {
    revalidateTag: (tag: string, ...rest: any[]) => void
    revalidatePath: (path: string, type?: 'page' | 'layout') => void
    /** Tag of all Craft fetches, default 'craft-revalidate' */
    tag?: string
    /** Extra arguments for revalidateTag, e.g. ['max'] on Next 16 */
    tagArgs?: unknown[]
    /** Route path of the sent page, or null to purge everything */
    getPagePath?: (sender: RevalidateSender) => string | null | undefined
    /** Expected token, default process.env.CRAFT_REVALIDATE_TOKEN */
    getToken?: () => string | undefined
}

const json = (body: Record<string, unknown>, status = 200): Response =>
    new Response(JSON.stringify(body), {
        headers: { 'Content-Type': 'application/json' },
        status
    })

const sha256 = (value: string): Buffer =>
    createHash('sha256').update(value).digest()

/**
 * Constant-time check. Hashing both sides first gives equal lengths, so
 * neither the content nor the length of the token leaks through timing.
 * Without an expected token nothing is accepted.
 */
export const isValidRevalidateToken = (
    token: unknown,
    expected: string | undefined
): boolean => {
    if (!expected || typeof token !== 'string' || !token) return false

    return timingSafeEqual(sha256(token), sha256(expected))
}

export const createRevalidateHandler = ({
    revalidateTag,
    revalidatePath,
    tag = 'craft-revalidate',
    tagArgs = [],
    getPagePath,
    getToken = () => process.env['CRAFT_REVALIDATE_TOKEN']
}: RevalidateOptions) =>
    async function POST(req: Request): Promise<Response> {
        let body: { token?: unknown; sender?: RevalidateSender } | null

        try {
            body = await req.json()
        } catch {
            body = null
        }

        if (!body || typeof body !== 'object') {
            return json({ message: 'invalid body' }, 400)
        }

        if (!isValidRevalidateToken(body.token, getToken())) {
            return json({ message: 'invalid token' }, 401)
        }

        revalidateTag(tag, ...tagArgs)

        const sender = body.sender ?? {}
        const path =
            typeof sender.uri === 'string' && sender.uri && getPagePath
                ? getPagePath(sender)
                : null

        if (path) {
            revalidatePath(path)

            return json({ message: `revalidated path: ${path}` })
        }

        revalidatePath('/', 'layout')

        return json({ message: 'revalidated all' })
    }
