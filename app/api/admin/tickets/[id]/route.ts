import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { successResponse, errorResponse, handleApiError } from '@/lib/api';
import { UpdateTicketSchema } from '@/lib/schemas';

// Helper to get ID from params (Next.js 15/16 await params)
// But in Next 16 app/api routes, params is a Promise or object depending on version.
// "params" prop in route handlers is now a Promise in dynamic routes.
// However, standard signature: export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> })

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const ticketId = parseInt(id, 10);

        const ticket = await prisma.ticket.findUnique({
            where: { id: ticketId },
            include: {
                messages: {
                    orderBy: { createdAt: 'asc' },
                    include: { sender: { select: { name: true, role: true } } }
                },
                assignedTo: { select: { id: true, name: true, email: true } },
                attachments: true,
            },
        });

        if (!ticket) {
            return errorResponse('Ticket not found', 404);
        }

        return successResponse(ticket);
    } catch (error) {
        return handleApiError(error);
    }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const ticketId = parseInt(id, 10);
        const body = await req.json();

        const validated = UpdateTicketSchema.parse(body);

        const ticket = await prisma.ticket.update({
            where: { id: ticketId },
            data: validated,
        });

        return successResponse(ticket);
    } catch (error) {
        return handleApiError(error);
    }
}
