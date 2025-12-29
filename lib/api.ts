import { NextResponse } from 'next/server';
import { ZodError } from 'zod';

type ApiResponse<T = null> = {
    success: boolean;
    data?: T;
    error?: string;
    errors?: Record<string, string[]>;
};

export function successResponse<T>(data: T, status = 200) {
    return NextResponse.json({ success: true, data }, { status });
}

export function errorResponse(message: string, status = 400, errors?: Record<string, string[]>) {
    return NextResponse.json({ success: false, error: message, errors }, { status });
}

export function handleApiError(error: unknown) {
    console.error('API Error:', error);

    if (error instanceof ZodError) {
        return errorResponse('Validation Error', 400, error.flatten().fieldErrors);
    }

    if (error instanceof Error) {
        return errorResponse(error.message, 500);
    }

    return errorResponse('Internal Server Error', 500);
}
