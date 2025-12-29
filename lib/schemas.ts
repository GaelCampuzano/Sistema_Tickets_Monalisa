import { z } from 'zod';

export const TicketCategoryEnum = z.enum(['HARDWARE', 'SOFTWARE', 'NETWORK', 'ACCESS', 'OTHER']);
export const TicketPriorityEnum = z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']);
export const TicketStatusEnum = z.enum(['OPEN', 'IN_PROGRESS', 'RESOLVED']);

// Mappings for UI Display
export const TicketCategoryDisplay: Record<string, string> = {
    HARDWARE: 'Hardware',
    SOFTWARE: 'Software',
    NETWORK: 'Redes',
    ACCESS: 'Accesos',
    OTHER: 'Otro',
};

export const TicketPriorityDisplay: Record<string, string> = {
    LOW: 'Baja',
    MEDIUM: 'Media',
    HIGH: 'Alta',
    CRITICAL: 'Crítica',
};

export const TicketStatusDisplay: Record<string, string> = {
    OPEN: 'Abierto',
    IN_PROGRESS: 'En Progreso',
    RESOLVED: 'Resuelto',
};

export const CreateTicketSchema = z.object({
    title: z.string().min(5, 'El título debe tener al menos 5 caracteres'),
    description: z.string().min(10, 'La descripción debe tener al menos 10 caracteres'),
    category: TicketCategoryEnum,
    priority: TicketPriorityEnum,
    contactName: z.string().min(2, 'El nombre es obligatorio'),
    contactEmail: z.string().email('Correo electrónico inválido'),
    file: z.any().optional(),
});

export type CreateTicketInput = z.infer<typeof CreateTicketSchema>;

export const UpdateTicketSchema = z.object({
    status: TicketStatusEnum.optional(),
    priority: TicketPriorityEnum.optional(),
    assignedToId: z.string().uuid().optional().nullable(),
});

export type UpdateTicketInput = z.infer<typeof UpdateTicketSchema>;
