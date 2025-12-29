'use client';

import { useState } from 'react';
import useSWR from 'swr';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Search, Loader2, AlertCircle, Clock, Calendar } from 'lucide-react';
import { TicketStatusDisplay, TicketPriorityDisplay, TicketCategoryDisplay } from '@/lib/schemas';

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function TrackTicketPage() {
    const [searchParams, setSearchParams] = useState<{ id: string; email: string } | null>(null);

    // Poll every 5 seconds if we have valid search params
    const { data, error, isLoading } = useSWR(
        searchParams ? `/api/tickets/track?id=${searchParams.id}&email=${searchParams.email}` : null,
        fetcher,
        { refreshInterval: 5000 }
    );

    const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        const id = formData.get('id') as string;
        const email = formData.get('email') as string;
        if (id && email) {
            setSearchParams({ id, email });
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'OPEN': return 'bg-blue-100 text-blue-800 border-blue-200';
            case 'IN_PROGRESS': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
            case 'RESOLVED': return 'bg-green-100 text-green-800 border-green-200';
            default: return 'bg-gray-100 text-gray-800 border-gray-200';
        }
    };

    return (
        <div className="max-w-3xl mx-auto space-y-8 py-6">
            <div className="text-center space-y-2">
                <h1 className="text-3xl font-bold tracking-tight text-neutral-900">Estado del Ticket</h1>
                <p className="text-neutral-500 text-lg">
                    Ingresa tu número de ticket y correo electrónico para ver el avance en tiempo real.
                </p>
            </div>

            <Card className="shadow-md border-neutral-200/60">
                <CardHeader className="bg-neutral-50/50 border-b border-neutral-100 pb-4">
                    <CardTitle>Buscar Ticket</CardTitle>
                    <CardDescription>Necesitamos verificar ambos datos por seguridad.</CardDescription>
                </CardHeader>
                <CardContent className="pt-6">
                    <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4 items-end">
                        <div className="flex-1 space-y-2 w-full">
                            <Label htmlFor="id">ID del Ticket</Label>
                            <div className="relative">
                                <span className="absolute left-3 top-2.5 text-neutral-400 font-bold">#</span>
                                <Input id="id" name="id" placeholder="Ej: 42" className="pl-7" required />
                            </div>
                        </div>
                        <div className="flex-1 space-y-2 w-full">
                            <Label htmlFor="email">Correo Electrónico</Label>
                            <Input id="email" name="email" type="email" placeholder="juan@ejemplo.com" required />
                        </div>
                        <Button type="submit" className="w-full md:w-auto font-semibold">
                            <Search className="mr-2 h-4 w-4" />
                            Buscar
                        </Button>
                    </form>
                </CardContent>
            </Card>

            {searchParams && (
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                    {isLoading && !data && (
                        <div className="flex justify-center py-12">
                            <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
                        </div>
                    )}

                    {error || (data && !data.success) ? (
                        <Card className="border-red-200 bg-red-50 shadow-sm">
                            <CardContent className="pt-6 text-red-700 flex flex-col items-center text-center gap-2">
                                <AlertCircle className="h-8 w-8 text-red-600" />
                                <div>
                                    <p className="font-semibold text-lg">No encontramos ese ticket.</p>
                                    <p className="text-sm">Por favor verifica que el ID y el correo sean correctos.</p>
                                </div>
                            </CardContent>
                        </Card>
                    ) : null}

                    {data?.success && data.data && (
                        <Card className="border-t-4 border-t-blue-600 shadow-md">
                            <CardHeader className="pb-4">
                                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                                    <div>
                                        <CardTitle className="text-2xl flex items-center gap-2">
                                            Ticket #{data.data.id}
                                            <span className="text-neutral-300 font-light">|</span>
                                            <span className="text-xl font-normal text-neutral-600">{data.data.title}</span>
                                        </CardTitle>
                                    </div>
                                    <div className={`px-4 py-1.5 rounded-full text-sm font-bold border ${getStatusColor(data.data.status)}`}>
                                        {TicketStatusDisplay[data.data.status]}
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent className="grid gap-6 pt-2">
                                <div className="flex items-center gap-6 text-sm text-neutral-500 border-b border-neutral-100 pb-4">
                                    <div className="flex items-center gap-1.5">
                                        <Calendar className="h-4 w-4" />
                                        Creado: {new Date(data.data.createdAt).toLocaleDateString("es-ES")}
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <Clock className="h-4 w-4" />
                                        Actualizado: {new Date(data.data.updatedAt).toLocaleTimeString("es-ES", { hour: '2-digit', minute: '2-digit' })}
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="p-4 bg-neutral-50 rounded-lg border border-neutral-100">
                                        <h4 className="text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1">Categoría</h4>
                                        <p className="font-medium text-neutral-900">{TicketCategoryDisplay[data.data.category]}</p>
                                    </div>
                                    <div className="p-4 bg-neutral-50 rounded-lg border border-neutral-100">
                                        <h4 className="text-xs font-bold text-neutral-500 uppercase tracking-wider mb-1">Prioridad</h4>
                                        <p className="font-medium text-neutral-900">{TicketPriorityDisplay[data.data.priority]}</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    )}
                </div>
            )}
        </div>
    );
}
