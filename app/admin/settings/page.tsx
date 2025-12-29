'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ToggleLeft, Construction } from 'lucide-react';

export default function SettingsPage() {
    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight text-neutral-900">Configuración</h1>
                <p className="text-neutral-500">Gestiona las preferencias del sistema.</p>
            </div>

            <Card>
                <CardHeader className="flex flex-row items-center gap-4">
                    <div className="p-3 bg-yellow-100 rounded-full">
                        <Construction className="h-6 w-6 text-yellow-600" />
                    </div>
                    <div>
                        <CardTitle>Módulo en Desarrollo</CardTitle>
                        <CardDescription>
                            Las opciones de configuración estarán disponibles en la próxima versión.
                        </CardDescription>
                    </div>
                </CardHeader>
                <CardContent className="space-y-4 pt-4">
                    <div className="p-4 bg-neutral-50 rounded border border-neutral-100">
                        <h3 className="font-semibold text-neutral-900 mb-2">Próximas Funcionalidades:</h3>
                        <ul className="list-disc list-inside text-neutral-600 space-y-1 text-sm">
                            <li>Gestión de usuarios ingenieros (invitar, borrar).</li>
                            <li>Configuración de notificaciones por correo (SMTP).</li>
                            <li>Personalización de categorías de tickets.</li>
                            <li>Integración con Slack/Teams.</li>
                        </ul>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
