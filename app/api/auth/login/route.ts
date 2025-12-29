import { NextRequest } from 'next/server';
import { getIronSession } from 'iron-session';
import { prisma } from '@/lib/prisma';
import { compare } from 'bcryptjs';
import { sessionOptions, SessionData } from '@/lib/session';
import { successResponse, errorResponse, handleApiError } from '@/lib/api';
import { z } from 'zod';

const LoginSchema = z.object({
    email: z.string().email(),
    password: z.string().min(1),
});

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { email, password } = LoginSchema.parse(body);

        const user = await prisma.user.findUnique({
            where: { email },
        });

        if (!user) {
            return errorResponse('Invalid email or password', 401);
        }

        const isValid = await compare(password, user.password);

        if (!isValid) {
            return errorResponse('Invalid email or password', 401);
        }

        if (user.role !== 'ENGINEER') {
            return errorResponse('Access denied', 403);
        }

        const res = successResponse({ user: { id: user.id, email: user.email, name: user.name } });
        const session = await getIronSession<SessionData>(req, res, sessionOptions);

        session.user = {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
        };
        session.isLoggedIn = true;
        await session.save();

        return res;
    } catch (error) {
        return handleApiError(error);
    }
}
