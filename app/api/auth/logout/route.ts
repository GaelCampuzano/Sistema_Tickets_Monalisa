import { NextRequest } from 'next/server';
import { getIronSession } from 'iron-session';
import { sessionOptions, SessionData } from '@/lib/session';
import { successResponse, handleApiError } from '@/lib/api';

export async function POST(req: NextRequest) {
    try {
        const res = successResponse({ loggedOut: true });
        const session = await getIronSession<SessionData>(req, res, sessionOptions);
        session.destroy();
        return res;
    } catch (error) {
        return handleApiError(error);
    }
}
