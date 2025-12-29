'use client';

import { useState } from 'react';
import { CreateTicketInput } from '@/lib/schemas';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle2 } from 'lucide-react';
import { TicketForm } from '@/components/TicketForm';

export default function CreateTicketPage() {
    const [successId, setSuccessId] = useState<number | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const onSubmit = async (data: CreateTicketInput) => {
        setIsSubmitting(true);
        setError(null);
        try {
            const formData = new FormData();
            formData.append('title', data.title);
            formData.append('category', data.category);
            formData.append('priority', data.priority);
            formData.append('description', data.description);
            formData.append('contactName', data.contactName);
            formData.append('contactEmail', data.contactEmail);

            if (data.file && data.file.length > 0) {
                formData.append('file', data.file[0]);
            }

            const response = await fetch('/api/tickets', {
                method: 'POST',
                // Content-Type header is explicitly NOT set so browser sets it with boundary
                body: formData,
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || 'Error al crear el ticket');
            }

            setSuccessId(result.data.publicId);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-[calc(100vh-4rem)] bg-background flex items-center justify-center p-4">
            <div className="w-full max-w-2xl space-y-8">

                {/* Header */}
                <div className="text-center space-y-2">
                    <h1 className="text-3xl font-bold tracking-tight text-foreground">Soporte Monalisa</h1>
                    <p className="text-muted-foreground">Describe tu problema y te ayudaremos a resolverlo lo antes posible.</p>
                </div>

                {/* Success Message */}
                {successId && (
                    <Card className="border-green-200 bg-green-50 dark:bg-green-900/20 dark:border-green-900 animate-in fade-in zoom-in duration-300">
                        <CardHeader className="flex flex-row items-center gap-4 pb-2">
                            <div className="p-2 bg-green-100 dark:bg-green-900/40 rounded-full">
                                <CheckCircle2 className="h-6 w-6 text-green-600 dark:text-green-400" />
                            </div>
                            <div>
                                <CardTitle className="text-xl text-green-700 dark:text-green-400">¡Ticket Creado!</CardTitle>
                                <CardDescription className="text-green-600/90 dark:text-green-500/90 font-medium">
                                    Tu número de ticket es <span className="font-bold text-lg mx-1">#{successId}</span>
                                </CardDescription>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-green-700/80 dark:text-green-500/80">
                                Hemos enviado un correo de confirmación a tu dirección. Puedes usar este número para consultar el estado en cualquier momento.
                            </p>
                        </CardContent>
                        <CardFooter>
                            <Button
                                variant="outline"
                                onClick={() => {
                                    setSuccessId(null);
                                }}
                                className="w-full border-green-200 text-green-700 hover:bg-green-100 hover:text-green-800 dark:border-green-800 dark:text-green-400 dark:hover:bg-green-900/50"
                            >
                                Crear Otro Ticket
                            </Button>
                        </CardFooter>
                    </Card>
                )}

                {/* Main Form */}
                {!successId && (
                    <TicketForm
                        onSubmit={onSubmit}
                        isSubmitting={isSubmitting}
                        error={error}
                    />
                )}
            </div>
        </div>
    );
}
