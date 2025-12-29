import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { successResponse, handleApiError } from '@/lib/api';

export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const status = searchParams.get('status');
        const priority = searchParams.get('priority');
        const search = searchParams.get('search');

        const where: any = {};

        if (status && status !== 'ALL') {
            where.status = status;
        }

        if (priority && priority !== 'ALL') {
            where.priority = priority;
        }

        if (search) {
            const searchNum = parseInt(search, 10);
            where.OR = [
                { title: { contains: search } },
                { contactEmail: { contains: search } },
                { contactName: { contains: search } },
            ];
            if (!isNaN(searchNum)) {
                where.OR.push({ id: searchNum });
            }
        }

        const tickets = await prisma.ticket.findMany({
            where,
            orderBy: { createdAt: 'desc' },
            take: 50, // Pagination for MVP
        });

        return successResponse(tickets);
    } catch (error) {
        return handleApiError(error);
    }
}
