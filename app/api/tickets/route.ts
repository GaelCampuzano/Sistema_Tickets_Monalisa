import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { successResponse, handleApiError } from '@/lib/api';
import { CreateTicketSchema } from '@/lib/schemas';
import { saveFile } from '@/lib/upload';

export async function POST(req: NextRequest) {
    try {
        const formData = await req.formData();

        const file = formData.get('file') as File | null;

        // Construct object for validation
        const data = {
            title: formData.get('title'),
            description: formData.get('description'),
            category: formData.get('category'),
            priority: formData.get('priority'),
            contactName: formData.get('contactName'),
            contactEmail: formData.get('contactEmail'),
        };

        const validatedData = CreateTicketSchema.parse(data);

        // Upload file if present
        let attachmentData = [];
        if (file && file.size > 0) {
            const path = await saveFile(file);
            attachmentData.push({
                filename: file.name,
                path,
                mimetype: file.type,
                size: file.size,
            });
        }

        const ticket = await prisma.ticket.create({
            data: {
                ...validatedData,
                status: 'OPEN',
                attachments: {
                    create: attachmentData,
                },
            },
        });

        // Return the ticket with the public ID
        // Note: The previous implementation returned `result.data.publicId` but the schema uses `id` (Int)
        // I should return the ticket object which has `id`.
        // The frontend expects `result.data.publicId`. Let's ensure consistency.
        // Prisma ticket `id` is Int.

        return successResponse({ ...ticket, publicId: ticket.id }, 201);
    } catch (error) {
        return handleApiError(error);
    }
}
