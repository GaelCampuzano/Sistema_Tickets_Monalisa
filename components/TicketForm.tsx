'use client';

import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
    CreateTicketSchema,
    TicketCategoryEnum,
    TicketPriorityEnum,
    TicketCategoryDisplay,
    TicketPriorityDisplay,
    type CreateTicketInput
} from '@/lib/schemas';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, Loader2 } from 'lucide-react';

interface TicketFormProps {
    onSubmit: (data: CreateTicketInput) => Promise<void> | void;
    isSubmitting?: boolean;
    error?: string | null;
}

export function TicketForm({ onSubmit, isSubmitting = false, error = null }: TicketFormProps) {
    const form = useForm<CreateTicketInput>({
        resolver: zodResolver(CreateTicketSchema),
        defaultValues: {
            priority: 'MEDIUM',
            category: 'OTHER',
        },
    });

    return (
        <Card className="shadow-lg border-border bg-card">
            <CardHeader>
                <CardTitle className="text-2xl text-card-foreground">Detalles del Ticket</CardTitle>
                <CardDescription className="text-muted-foreground">
                    Toda la información es necesaria para procesar tu solicitud.
                </CardDescription>
            </CardHeader>
            <form onSubmit={form.handleSubmit(onSubmit)}>
                <CardContent className="space-y-6">
                    {error && (
                        <Card className="border-destructive/50 bg-destructive/10">
                            <CardContent className="pt-6 text-destructive font-medium flex items-center gap-2">
                                <AlertCircle className="h-5 w-5" />
                                {error}
                            </CardContent>
                        </Card>
                    )}

                    <div className="space-y-2">
                        <Label htmlFor="title" className="text-foreground">Título del Problema</Label>
                        <Input
                            id="title"
                            placeholder="Ej: No puedo acceder a mi correo"
                            {...form.register('title')}
                            className="bg-background border-input text-foreground placeholder:text-muted-foreground focus-visible:ring-ring"
                        />
                        {form.formState.errors.title && (
                            <p className="text-sm text-destructive font-medium">{form.formState.errors.title.message as string}</p>
                        )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <Label htmlFor="category" className="text-foreground">Categoría</Label>
                            <Controller
                                control={form.control}
                                name="category"
                                render={({ field }) => (
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Selecciona una categoría" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {TicketCategoryEnum.options.map((cat) => (
                                                <SelectItem key={cat} value={cat}>{TicketCategoryDisplay[cat]}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                )}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="priority" className="text-foreground">Prioridad</Label>
                            <Controller
                                control={form.control}
                                name="priority"
                                render={({ field }) => (
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Selecciona una prioridad" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {TicketPriorityEnum.options.map((prio) => (
                                                <SelectItem key={prio} value={prio}>{TicketPriorityDisplay[prio]}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                )}
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="description" className="text-foreground">Descripción Detallada</Label>
                        <Textarea
                            id="description"
                            placeholder="Explica qué estabas haciendo cuando ocurrió el error..."
                            className="min-h-[120px] bg-background border-input text-foreground placeholder:text-muted-foreground focus-visible:ring-ring"
                            {...form.register('description')}
                        />
                        {form.formState.errors.description && (
                            <p className="text-sm text-destructive font-medium">{form.formState.errors.description.message as string}</p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="file" className="text-foreground">Archivo Adjunto (Opcional)</Label>
                        <Input
                            id="file"
                            type="file"
                            className="bg-background border-input text-foreground cursor-pointer file:cursor-pointer"
                            {...form.register('file')}
                        />
                        <p className="text-xs text-muted-foreground">Formatos soportados: JPG, PNG, PDF.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <Label htmlFor="contactName" className="text-foreground">Tu Nombre</Label>
                            <Input
                                id="contactName"
                                placeholder="Juan Pérez"
                                {...form.register('contactName')}
                                className="bg-background border-input text-foreground placeholder:text-muted-foreground focus-visible:ring-ring"
                            />
                            {form.formState.errors.contactName && (
                                <p className="text-sm text-destructive font-medium">{form.formState.errors.contactName.message as string}</p>
                            )}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="contactEmail" className="text-foreground">Tu Correo</Label>
                            <Input
                                id="contactEmail"
                                type="email"
                                placeholder="juan@empresa.com"
                                {...form.register('contactEmail')}
                                className="bg-background border-input text-foreground placeholder:text-muted-foreground focus-visible:ring-ring"
                            />
                            {form.formState.errors.contactEmail && (
                                <p className="text-sm text-destructive font-medium">{form.formState.errors.contactEmail.message as string}</p>
                            )}
                        </div>
                    </div>

                </CardContent>
                <CardFooter className="pt-2">
                    <Button
                        type="submit"
                        className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-semibold h-11 text-base shadow-sm"
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Enviando Ticket...
                            </>
                        ) : (
                            'Enviar Solicitud'
                        )}
                    </Button>
                </CardFooter>
            </form>
        </Card>
    );
}
