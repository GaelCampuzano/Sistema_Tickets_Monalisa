'use client';

import React, { useState, useRef, useEffect } from 'react';
import useSWR, { mutate } from 'swr';
import { useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { TicketPriorityEnum, TicketStatusEnum, TicketStatusDisplay, TicketPriorityDisplay, TicketCategoryDisplay } from '@/lib/schemas';
import { cn } from '@/lib/utils';
import { User, MessageSquare, Save, Send, ShieldAlert, Clock, Mail, Loader2, Lock, FileText as FileIcon } from 'lucide-react';

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function TicketDetailPage() {
    const params = useParams();
    const id = params?.id;
    const { data, error, isLoading, mutate } = useSWR(id ? `/api/admin/tickets/${id}` : null, fetcher, { refreshInterval: 5000 });

    const [newMessage, setNewMessage] = useState('');
    const [isInternal, setIsInternal] = useState(false);
    const [isSending, setIsSending] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const ticket = data?.data;

    // Auto-scroll to bottom of chat
    useEffect(() => {
        if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [ticket?.messages]);

    const handleStatusChange = async (newStatus: string) => {
        await fetch(`/api/admin/tickets/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: newStatus }),
        });
        mutate();
    };

    const handlePriorityChange = async (newPriority: string) => {
        await fetch(`/api/admin/tickets/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ priority: newPriority }),
        });
        mutate();
    };

    const handleSendMessage = async () => {
        if (!newMessage.trim()) return;
        setIsSending(true);
        try {
            await fetch(`/api/admin/tickets/${id}/messages`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ content: newMessage, isInternal }),
            });
            setNewMessage('');
            mutate();
        } finally {
            setIsSending(false);
        }
    };

    if (isLoading) return <div className="p-8 text-center flex flex-col items-center gap-2"><Loader2 className="animate-spin" /> Cargando detalles...</div>;
    if (!ticket) return <div className="p-8 text-center text-red-500">Ticket no encontrado</div>;

    return (
        <div className="flex flex-col h-[calc(100vh-theme(spacing.32))] gap-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-4 bg-white/50 backdrop-blur-sm -mx-6 px-6 pt-2 sticky top-0 z-10">
                <div>
                    <div className="flex items-center gap-2">
                        <h1 className="text-2xl font-bold">#{ticket.id}</h1>
                        <span className="text-neutral-300 text-2xl font-light">|</span>
                        <h2 className="text-xl text-neutral-700 font-semibold">{ticket.title}</h2>
                    </div>
                    <p className="text-neutral-500 text-sm mt-1 flex items-center gap-2">
                        {ticket.contactName} ({ticket.contactEmail})
                        <span className="w-1 h-1 rounded-full bg-neutral-300"></span>
                        {new Date(ticket.createdAt).toLocaleString("es-ES")}
                    </p>
                </div>
                <div className="flex gap-2">
                    <Select
                        value={ticket.status}
                        onValueChange={handleStatusChange}
                    >
                        <SelectTrigger className={cn("w-[140px] font-medium border-none ring-1 px-3", {
                            'bg-blue-50 text-blue-700 ring-blue-200': ticket.status === 'OPEN',
                            'bg-yellow-50 text-yellow-700 ring-yellow-200': ticket.status === 'IN_PROGRESS',
                            'bg-green-50 text-green-700 ring-green-200': ticket.status === 'RESOLVED',
                        })}>
                            <SelectValue placeholder="Estado" />
                        </SelectTrigger>
                        <SelectContent>
                            {TicketStatusEnum.options.map(s => <SelectItem key={s} value={s}>{TicketStatusDisplay[s]}</SelectItem>)}
                        </SelectContent>
                    </Select>
                    <Select
                        value={ticket.priority}
                        onValueChange={handlePriorityChange}
                    >
                        <SelectTrigger className="w-[140px]">
                            <SelectValue placeholder="Prioridad" />
                        </SelectTrigger>
                        <SelectContent>
                            {TicketPriorityEnum.options.map(p => <SelectItem key={p} value={p}>{TicketPriorityDisplay[p]}</SelectItem>)}
                        </SelectContent>
                    </Select>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full overflow-hidden pb-4">
                {/* Left Column: Details */}
                <div className="space-y-6 overflow-y-auto pr-2 custom-scrollbar">
                    <Card className="shadow-sm border-neutral-200">
                        <CardHeader className="bg-neutral-50/50 py-3 border-b">
                            <CardTitle className="text-sm font-semibold flex items-center gap-2 text-neutral-700"><ShieldAlert className="h-4 w-4 text-neutral-500" /> Descripción del Problema</CardTitle>
                        </CardHeader>
                        <CardContent className="pt-4">
                            <p className="whitespace-pre-wrap text-sm leading-relaxed text-neutral-700">{ticket.description}</p>
                        </CardContent>
                    </Card>

                    <Card className="shadow-sm border-neutral-200">
                        <CardHeader className="bg-neutral-50/50 py-3 border-b">
                            <CardTitle className="text-sm font-semibold flex items-center gap-2 text-neutral-700"><User className="h-4 w-4 text-neutral-500" /> Información del Contacto</CardTitle>
                        </CardHeader>
                        <CardContent className="text-sm space-y-3 pt-4">
                            <div className="flex justify-between py-1 border-b border-neutral-50">
                                <span className="text-neutral-500">Nombre</span>
                                <span className="font-medium text-neutral-900">{ticket.contactName}</span>
                            </div>
                            <div className="flex justify-between py-1 border-b border-neutral-50">
                                <span className="text-neutral-500">Email</span>
                                <span className="font-medium text-neutral-900">{ticket.contactEmail}</span>
                            </div>
                            <div className="flex justify-between py-1 pt-1">
                                <span className="text-neutral-500">Categoría</span>
                                <span className="font-medium bg-neutral-100 px-2.5 py-0.5 rounded text-neutral-700 border border-neutral-200">{TicketCategoryDisplay[ticket.category]}</span>
                            </div>
                        </CardContent>
                    </Card>


                    <Card className="shadow-sm border-neutral-200">
                        <CardHeader className="bg-neutral-50/50 py-3 border-b">
                            <CardTitle className="text-sm font-semibold flex items-center gap-2 text-neutral-700">
                                <FileIcon className="h-4 w-4 text-neutral-500" /> Archivos Adjuntos
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="pt-4">
                            {ticket.attachments && ticket.attachments.length > 0 ? (
                                <div className="space-y-2">
                                    {ticket.attachments.map((file: any) => (
                                        <a
                                            key={file.id}
                                            href={file.path}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex items-center gap-2 p-2 rounded border border-neutral-200 hover:bg-neutral-50 transition-colors group"
                                        >
                                            <div className="bg-neutral-100 p-2 rounded">
                                                {file.mimetype.startsWith('image/') ? (
                                                    <img src={file.path} alt={file.filename} className="w-8 h-8 object-cover rounded" />
                                                ) : (
                                                    <FileIcon className="h-5 w-5 text-neutral-500" />
                                                )}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-medium text-neutral-700 truncate group-hover:text-blue-600 group-hover:underline">{file.filename}</p>
                                                <p className="text-xs text-neutral-400">{(file.size / 1024).toFixed(1)} KB</p>
                                            </div>
                                        </a>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-sm text-neutral-400 italic">No hay archivos adjuntos.</p>
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* Right Column: Chat/Activity */}
                <div className="lg:col-span-2 flex flex-col h-full bg-white rounded-lg border border-neutral-200 shadow-sm overflow-hidden ring-1 ring-neutral-900/5">
                    <div className="p-3 border-b bg-neutral-50/80 font-medium flex items-center gap-2 text-sm text-neutral-600 backdrop-blur-sm">
                        <MessageSquare className="h-4 w-4" /> Actividad y Comunicación
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 space-y-6 bg-slate-50/30">
                        {ticket.messages.length === 0 ? (
                            <div className="text-center text-neutral-400 py-20 flex flex-col items-center">
                                <MessageSquare className="h-12 w-12 opacity-20 mb-3" />
                                <p className="italic">No hay mensajes aún.</p>
                                <p className="text-sm opacity-80">Inicia la conversación o añade una nota interna.</p>
                            </div>
                        ) : (
                            ticket.messages.map((msg: any) => (
                                <div key={msg.id} className={cn("flex flex-col max-w-[85%]", msg.sender ? "ml-auto items-end" : "mr-auto items-start")}>
                                    <div className="flex items-center gap-2 mb-1 px-1">
                                        <span className="text-xs font-bold text-neutral-600">{msg.senderName || ticket.contactName}</span>
                                        <span className="text-[10px] text-neutral-400">{new Date(msg.createdAt).toLocaleString("es-ES")}</span>
                                    </div>
                                    <div className={cn("rounded-2xl px-5 py-3 shadow-sm text-sm border leading-relaxed relative group", {
                                        "bg-blue-600 text-white border-blue-600 rounded-tr-none": msg.sender && !msg.isInternal, // Engineer public reply
                                        "bg-yellow-50 border-yellow-200 text-yellow-900 rounded-tr-none": msg.isInternal, // Internal Note
                                        "bg-white border-neutral-200 text-neutral-800 rounded-tl-none": !msg.sender, // Customer
                                    })}>
                                        {msg.isInternal && (
                                            <div className="absolute -top-2.5 -right-2 bg-yellow-100 text-yellow-700 px-1.5 py-0.5 rounded border border-yellow-200 shadow-sm flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider">
                                                <Lock className="h-3 w-3" /> Interno
                                            </div>
                                        )}
                                        <p className="whitespace-pre-wrap">{msg.content}</p>
                                    </div>
                                </div>
                            ))
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    <div className="p-4 bg-white border-t">
                        <div className="mb-3 flex items-center justify-between">
                            <span className="text-sm font-medium text-neutral-700 flex items-center gap-2">
                                <Send className="h-3.5 w-3.5" /> Responder
                            </span>
                            <div className="flex items-center gap-2">
                                <label className={cn("text-xs font-medium cursor-pointer select-none flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-colors", isInternal ? "bg-yellow-100 text-yellow-800 ring-1 ring-yellow-200" : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200")}>
                                    <input type="checkbox" className="hidden" checked={isInternal} onChange={(e) => setIsInternal(e.target.checked)} />
                                    <Lock className="h-3 w-3" />
                                    {isInternal ? 'Nota Interna (Privada)' : 'Marcar como Nota Interna'}
                                </label>
                            </div>
                        </div>
                        <div className="flex gap-3">
                            <Textarea
                                value={newMessage}
                                onChange={(e) => setNewMessage(e.target.value)}
                                placeholder={isInternal ? "Escribe una nota interna visible solo para ingenieros..." : "Escribe una respuesta para el cliente..."}
                                className={cn("min-h-[80px] sm:min-h-[60px] resize-none", isInternal ? "bg-yellow-50 focus-visible:ring-yellow-500 border-yellow-200" : "")}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' && !e.shiftKey) {
                                        e.preventDefault();
                                        handleSendMessage();
                                    }
                                }}
                            />
                            <Button
                                className={cn("h-auto px-6 shadow-sm transition-all", isInternal ? "bg-yellow-600 hover:bg-yellow-700 text-white" : "bg-blue-600 hover:bg-blue-700")}
                                onClick={handleSendMessage}
                                disabled={isSending || !newMessage.trim()}
                            >
                                {isSending ? <Loader2 className="animate-spin" /> : <Send className="h-5 w-5" />}
                            </Button>
                        </div>
                        <p className="text-[10px] text-neutral-400 mt-2 text-right">Presiona Enter para enviar, Shift+Enter para salto de línea.</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
