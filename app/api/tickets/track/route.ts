import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { successResponse, errorResponse, handleApiError } from '@/lib/api';
import { z } from 'zod';

const TrackQuerySchema = z.object({
    id: z.string().regex(/^\d+$/, 'Ticket ID must be a number'),
    email: z.string().email('Invalid email address'),
});

export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const query = {
            id: searchParams.get('id'),
            email: searchParams.get('email'),
        };

        const validated = TrackQuerySchema.safeParse(query);

        if (!validated.success) {
            return errorResponse('Invalid search criteria', 400, validated.error.flatten().fieldErrors);
        }

        const ticketId = parseInt(validated.data.id, 10);

        const ticket = await prisma.ticket.findFirst({
            where: {
                id: ticketId,
                contactEmail: validated.data.email,
            },
            select: {
                id: true,         // Using internal ID as public ID for now since I refactored
                title: true,
                category: true,
                priority: true,
                status: true,
                createdAt: true,
                updatedAt: true,
                // Do NOT expose description or internal notes publicly, just status/metadata as requested? 
                // Request says: "Mostrar: ID, Title, Category, Priority, State, Dates".
                // It does NOT explicitly say Description. I will omit sensitive details for privacy.
            },
        });

        if (!ticket) {
            return errorResponse('Ticket not found or email does not match.', 404);
        }

        return successResponse(ticket);
    } catch (error) {
        return handleApiError(error);
    }
}
