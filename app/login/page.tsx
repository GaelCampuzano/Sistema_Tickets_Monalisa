'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Lock, Loader2, Link as ExternalLink } from 'lucide-react';
import Link from 'next/link';

export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const router = useRouter();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        try {
            const res = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });

            if (res.ok) {
                router.push('/admin/dashboard');
            } else {
                const data = await res.json();
                setError(data.error || 'Credenciales inválidas');
            }
        } catch (err) {
            setError('Ocurrió un error al intentar iniciar sesión');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-neutral-100 px-4">
            <Card className="w-full max-w-md shadow-lg border-neutral-200">
                <CardHeader className="space-y-1 text-center pb-6 border-b bg-white rounded-t-lg">
                    <div className="flex justify-center mb-2">
                        <div className="p-3 bg-blue-50 rounded-full">
                            <Lock className="h-6 w-6 text-blue-600" />
                        </div>
                    </div>
                    <CardTitle className="text-2xl font-bold text-neutral-900">Acceso a Ingenieros</CardTitle>
                    <CardDescription className="text-neutral-500">
                        Ingresa tus credenciales para administrar los tickets.
                    </CardDescription>
                </CardHeader>
                <form onSubmit={handleLogin}>
                    <CardContent className="space-y-4 pt-6 bg-white">
                        {error && (
                            <div className="bg-red-50 border border-red-100 text-red-600 p-3 rounded-md text-sm font-medium text-center animate-in fade-in slide-in-from-top-1">
                                {error}
                            </div>
                        )}
                        <div className="space-y-2">
                            <Label htmlFor="email">Correo Electrónico</Label>
                            <Input
                                id="email"
                                type="email"
                                placeholder="admin@monalisa.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                className="focus-visible:ring-blue-500"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="password">Contraseña</Label>
                            <Input
                                id="password"
                                type="password"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                className="focus-visible:ring-blue-500"
                            />
                        </div>
                    </CardContent>
                    <CardFooter className="flex flex-col gap-4 bg-neutral-50/50 pt-6 pb-6 rounded-b-lg border-t">
                        <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 font-semibold" disabled={isLoading}>
                            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                            {isLoading ? 'Verificando...' : 'Iniciar Sesión'}
                        </Button>
                        <div className="text-center">
                            <Link href="/" className="text-sm text-neutral-500 hover:text-neutral-900 flex items-center justify-center gap-1 group">
                                <ExternalLink className="h-3 w-3 group-hover:text-blue-600 transition-colors" />
                                Volver a la página pública
                            </Link>
                        </div>
                    </CardFooter>
                </form>
            </Card>
        </div>
    );
}
