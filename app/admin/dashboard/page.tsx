'use client';

import { useState } from 'react';
import useSWR from 'swr';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { TicketStatusEnum, TicketPriorityEnum, TicketStatusDisplay, TicketPriorityDisplay, TicketCategoryDisplay } from '@/lib/schemas';
import { Search, Filter, Loader2 } from 'lucide-react';

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function AdminDashboard() {
    const [filters, setFilters] = useState({
        status: 'ALL',
        priority: 'ALL',
        search: '',
    });

    const { data: statsData } = useSWR('/api/admin/stats', fetcher, { refreshInterval: 10000 });

    const queryString = new URLSearchParams(filters).toString();
    const { data: ticketsData, isLoading } = useSWR(`/api/admin/tickets?${queryString}`, fetcher, { refreshInterval: 5000 });

    const stats = statsData?.data || { total: 0, open: 0, inProgress: 0, resolved: 0, critical: 0 };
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
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold tracking-tight text-neutral-900">Panel de Control</h1>
                <p className="text-neutral-500">Resumen general y gestión de tickets.</p>
            </div>

            {/* Stats Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Tickets</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.total}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-blue-600">Abiertos</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.open}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-yellow-600">En Progreso</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.inProgress}</div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-red-600">Críticos (Sin Resolver)</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-red-600">{stats.critical}</div>
                    </CardContent>
                </Card>
            </div>

            {/* Filters & Table */}
            <div className="space-y-4">
                <div className="flex flex-col sm:flex-row gap-4">
                    <div className="relative flex-1">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-neutral-500" />
                        <Input
                            placeholder="Buscar por ID, Nombre o Email..."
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
                                <thead className="[&_tr]:border-b">
                                    <tr className="border-b transition-colors hover:bg-neutral-50/50 data-[state=selected]:bg-neutral-50">
                                        <th className="h-12 px-4 align-middle font-medium text-neutral-500">ID</th>
                                        <th className="h-12 px-4 align-middle font-medium text-neutral-500">Título</th>
                                        <th className="h-12 px-4 align-middle font-medium text-neutral-500">Prioridad</th>
                                        <th className="h-12 px-4 align-middle font-medium text-neutral-500">Estado</th>
                                        <th className="h-12 px-4 align-middle font-medium text-neutral-500">Categoría</th>
                                        <th className="h-12 px-4 align-middle font-medium text-neutral-500">Fecha</th>
                                        <th className="h-12 px-4 align-middle font-medium text-neutral-500 text-right">Acción</th>
                                    </tr>
                                </thead>
                                <tbody className="[&_tr:last-child]:border-0">
                                    {isLoading ? (
                                        <tr><td colSpan={7} className="h-32 text-center text-neutral-500 flex flex-col items-center justify-center p-8 w-full"><Loader2 className="animate-spin mb-2 h-6 w-6" />Cargando tickets...</td></tr>
                                    ) : tickets.length === 0 ? (
                                        <tr><td colSpan={7} className="h-32 text-center text-neutral-500">No se encontraron tickets.</td></tr>
                                    ) : (
                                        tickets.map((ticket: any) => (
                                            <tr key={ticket.id} className="border-b transition-colors hover:bg-neutral-50/50">
                                                <td className="p-4 font-medium">#{ticket.id}</td>
                                                <td className="p-4 font-medium text-neutral-900">{ticket.title}</td>
                                                <td className="p-4">
                                                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${priorityColors[ticket.priority]}`}>
                                                        {TicketPriorityDisplay[ticket.priority]}
                                                    </span>
                                                </td>
                                                <td className="p-4">
                                                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${statusColors[ticket.status]}`}>
                                                        {TicketStatusDisplay[ticket.status]}
                                                    </span>
                                                </td>
                                                <td className="p-4 text-neutral-600">{TicketCategoryDisplay[ticket.category]}</td>
                                                <td className="p-4 text-neutral-500">{new Date(ticket.createdAt).toLocaleDateString("es-ES")}</td>
                                                <td className="p-4 text-right">
                                                    <Link href={`/admin/tickets/${ticket.id}`} passHref>
                                                        <Button variant="outline" size="sm" className="hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200">Ver Detalles</Button>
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
        </div>
    );
}
