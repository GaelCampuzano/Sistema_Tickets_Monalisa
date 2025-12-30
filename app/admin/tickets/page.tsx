'use client';

import { useState } from 'react';
import useSWR from 'swr';
import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { TicketStatusEnum, TicketPriorityEnum, TicketStatusDisplay, TicketPriorityDisplay, TicketCategoryDisplay } from '@/lib/schemas';
import { Search, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function TicketsListPage() {
    const [filters, setFilters] = useState({
        status: 'ALL',
        priority: 'ALL',
        search: '',
    });

    const queryString = new URLSearchParams(filters).toString();
    const { data: ticketsData, isLoading } = useSWR(`/api/admin/tickets?${queryString}`, fetcher, { refreshInterval: 5000 });

    const tickets = ticketsData?.data || [];

    const handleFilterChange = (key: string, value: string) => {
        setFilters(prev => ({ ...prev, [key]: value }));
    };

    const statusColors: Record<string, string> = {
        OPEN: 'bg-blue-100 text-blue-800',
        IN_PROGRESS: 'bg-yellow-100 text-yellow-800',
        RESOLVED: 'bg-green-100 text-green-800',
    };

    const priorityColors: Record<string, string> = {
        LOW: 'bg-neutral-100 text-neutral-800',
        MEDIUM: 'bg-blue-50 text-blue-700',
        HIGH: 'bg-orange-50 text-orange-700',
        CRITICAL: 'bg-red-100 text-red-800',
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-neutral-900">Gestión de Tickets</h1>
                    <p className="text-neutral-500">Administra todas las solicitudes de soporte.</p>
                </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-neutral-500" />
                    <Input
                        placeholder="Buscar por ID o asunto..."
                        className="pl-8"
                        value={filters.search}
                        onChange={(e) => handleFilterChange('search', e.target.value)}
                    />
                </div>
                <Select
                    value={filters.status}
                    onValueChange={(value) => handleFilterChange('status', value)}
                >
                    <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Estado" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="ALL">Todos los Estados</SelectItem>
                        {TicketStatusEnum.options.map(s => <SelectItem key={s} value={s}>{TicketStatusDisplay[s]}</SelectItem>)}
                    </SelectContent>
                </Select>
                <Select
                    value={filters.priority}
                    onValueChange={(value) => handleFilterChange('priority', value)}
                >
                    <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Prioridad" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="ALL">Todas las Prioridades</SelectItem>
                        {TicketPriorityEnum.options.map(p => <SelectItem key={p} value={p}>{TicketPriorityDisplay[p]}</SelectItem>)}
                    </SelectContent>
                </Select>
            </div>

            <Card>
                <div className="rounded-md border">
                    <div className="relative w-full overflow-auto">
                        <table className="w-full caption-bottom text-sm text-left">
                            <thead className="[&_tr]:border-b bg-neutral-50/50">
                                <tr className="border-b transition-colors data-[state=selected]:bg-neutral-50">
                                    <th className="h-12 px-4 align-middle font-medium text-neutral-500">ID</th>
                                    <th className="h-12 px-4 align-middle font-medium text-neutral-500">Asunto</th>
                                    <th className="h-12 px-4 align-middle font-medium text-neutral-500">Solicitante</th>
                                    <th className="h-12 px-4 align-middle font-medium text-neutral-500">Estado</th>
                                    <th className="h-12 px-4 align-middle font-medium text-neutral-500">Prioridad</th>
                                    <th className="h-12 px-4 align-middle font-medium text-neutral-500">Fecha</th>
                                    <th className="h-12 px-4 align-middle font-medium text-neutral-500 text-right">Acción</th>
                                </tr>
                            </thead>
                            <tbody className="[&_tr:last-child]:border-0">
                                {isLoading ? (
                                    <tr><td colSpan={7} className="h-32 text-center text-neutral-500"><Loader2 className="animate-spin inline mr-2" /> Cargando...</td></tr>
                                ) : tickets.length === 0 ? (
                                    <tr><td colSpan={7} className="h-32 text-center text-neutral-500">No se encontraron tickets.</td></tr>
                                ) : (
                                    tickets.map((ticket: any) => (
                                        <tr key={ticket.id} className="border-b transition-colors hover:bg-neutral-50/50">
                                            <td className="p-4 font-medium">#{ticket.id}</td>
                                            <td className="p-4 font-medium text-neutral-900 max-w-[300px] truncate">{ticket.title}</td>
                                            <td className="p-4 text-neutral-600">
                                                <div className="flex flex-col">
                                                    <span>{ticket.contactName}</span>
                                                    <span className="text-xs text-neutral-400">{ticket.contactEmail}</span>
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                <span className={cn("px-2.5 py-0.5 rounded-full text-xs font-medium border", statusColors[ticket.status].replace('bg-', 'bg-').replace('text-', 'text- border-'))}>
                                                    {TicketStatusDisplay[ticket.status]}
                                                </span>
                                            </td>
                                            <td className="p-4">
                                                <div className="flex items-center gap-2">
                                                    <span className={cn("w-2 h-2 rounded-full", {
                                                        'bg-neutral-400': ticket.priority === 'LOW',
                                                        'bg-blue-500': ticket.priority === 'MEDIUM',
                                                        'bg-orange-500': ticket.priority === 'HIGH',
                                                        'bg-red-600': ticket.priority === 'CRITICAL'
                                                    })}></span>
                                                    {TicketPriorityDisplay[ticket.priority]}
                                                </div>
                                            </td>
                                            <td className="p-4 text-neutral-500 text-xs">
                                                {new Date(ticket.createdAt).toLocaleDateString("es-ES")}
                                                <br />
                                                {new Date(ticket.createdAt).toLocaleTimeString("es-ES", { hour: '2-digit', minute: '2-digit' })}
                                            </td>
                                            <td className="p-4 text-right">
                                                <Link href={`/admin/tickets/${ticket.id}`} passHref>
                                                    <Button variant="ghost" size="sm" className="hover:bg-blue-50 hover:text-blue-600">Ver</Button>
                                                </Link>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </Card>
        </div>
    );
}
