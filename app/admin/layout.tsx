'use client';

import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { LayoutDashboard, Ticket, Settings, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { ModeToggle } from '@/components/mode-toggle';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const pathname = usePathname();

    const handleLogout = async () => {
        await fetch('/api/auth/logout', { method: 'POST' });
        router.push('/login');
        router.refresh();
    };

    return (
        <div className="flex h-screen w-full bg-muted/40 text-foreground">
            <div className="hidden border-r bg-background lg:block lg:w-64 border-border">
                <div className="flex h-full flex-col gap-2">
                    <div className="flex h-[60px] items-center border-b border-border px-6">
                        <Link className="flex items-center gap-2 font-semibold" href="/admin/dashboard">
                            <span className="">Panel de Control</span>
                        </Link>
                    </div>
                    <div className="flex-1 overflow-auto py-2">
                        <nav className="grid items-start px-4 text-sm font-medium">
                            <Link
                                href="/admin/dashboard"
                                className={cn(
                                    "flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-foreground",
                                    pathname === '/admin/dashboard' ? "bg-muted text-foreground" : "text-muted-foreground"
                                )}
                            >
                                <LayoutDashboard className="h-4 w-4" />
                                Dashboard
                            </Link>
                            <Link
                                href="/admin/tickets"
                                className={cn(
                                    "flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-foreground",
                                    pathname.startsWith('/admin/tickets') ? "bg-muted text-foreground" : "text-muted-foreground"
                                )}
                            >
                                <Ticket className="h-4 w-4" />
                                Tickets
                            </Link>
                            <Link
                                href="/admin/settings"
                                className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-foreground"
                            >
                                <Settings className="h-4 w-4" />
                                Configuración
                            </Link>
                        </nav>
                    </div>
                </div>
            </div>
            <div className="flex flex-col flex-1 overflow-hidden">
                <header className="flex h-[60px] items-center gap-4 border-b border-border bg-background px-6">
                    <div className="w-full flex-1">
                        {/* Header content */}
                    </div>
                    <div className="flex items-center gap-2">
                        <ModeToggle />
                        <Button variant="ghost" size="sm" onClick={handleLogout} className="text-muted-foreground hover:text-destructive">
                            <LogOut className="h-4 w-4 mr-2" />
                            Cerrar Sesión
                        </Button>
                    </div>
                </header>
                <main className="flex-1 overflow-auto p-6 bg-muted/40">
                    {children}
                </main>
            </div>
        </div>
    );
}
