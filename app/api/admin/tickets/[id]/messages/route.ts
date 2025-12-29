import { NextRequest } from 'next/server';
import { getIronSession } from 'iron-session';
import { sessionOptions, SessionData } from '@/lib/session';
import { prisma } from '@/lib/prisma';
import { successResponse, errorResponse, handleApiError } from '@/lib/api';
import { z } from 'zod';

const CreateMessageSchema = z.object({
    content: z.string().min(1, 'Message cannot be empty'),
    isInternal: z.boolean().default(false),
});

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const ticketId = parseInt(id, 10);

        const session = await getIronSession<SessionData>(req, new Response(), sessionOptions);
        if (!session.isLoggedIn || !session.user) {
            return errorResponse('Unauthorized', 401);
        }

        const body = await req.json();
        const { content, isInternal } = CreateMessageSchema.parse(body);

        const message = await prisma.message.create({
            data: {
                content,
                isInternal,
                ticketId,
                senderId: session.user.id,
                senderName: session.user.name,
            },
            include: {
                sender: { select: { name: true, role: true } }
            }
        });

        // Auto-update ticket updatedAt
        await prisma.ticket.update({
            where: { id: ticketId },
            data: { updatedAt: new Date() }
        });

        return successResponse(message, 201);
    } catch (error) {
        return handleApiError(error);
    }
}
