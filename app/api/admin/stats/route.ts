import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { successResponse, handleApiError } from '@/lib/api';

export async function GET(req: NextRequest) {
    try {
        const total = await prisma.ticket.count();
        const open = await prisma.ticket.count({ where: { status: 'OPEN' } });
        const inProgress = await prisma.ticket.count({ where: { status: 'IN_PROGRESS' } });
        const resolved = await prisma.ticket.count({ where: { status: 'RESOLVED' } });
        const critical = await prisma.ticket.count({ where: { priority: 'CRITICAL', status: { not: 'RESOLVED' } } });

        return successResponse({
            total,
            open,
            inProgress,
            resolved,
            critical,
        });
    } catch (error) {
        return handleApiError(error);
    }
}
