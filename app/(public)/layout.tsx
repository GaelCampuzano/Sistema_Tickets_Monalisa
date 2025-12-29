import Link from "next/link"
import { LifeBuoy } from "lucide-react"
import { ModeToggle } from '@/components/mode-toggle';

export default function PublicLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <div className="flex min-h-screen flex-col bg-muted/40 text-foreground">
            <header className="border-b bg-background border-border sticky top-0 z-50">
                <div className="container mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center gap-2 font-bold text-xl text-foreground">
                        <LifeBuoy className="h-6 w-6 text-primary" />
                        <span>Soporte Monalisa</span>
                    </div>
                    <div className="flex items-center gap-4">
                        <nav className="flex items-center gap-4 text-sm font-medium">
                            <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors">Nuevo Ticket</Link>
                            <Link href="/track" className="text-muted-foreground hover:text-foreground transition-colors">Consultar Estado</Link>
                            <Link href="/login" className="text-primary hover:underline ml-4 font-medium">Acceso Ingenieros</Link>
                        </nav>
                        <ModeToggle />
                    </div>
                </div>
            </header>
            <main className="flex-1 container mx-auto px-4 py-8 sm:px-6 lg:px-8">
                {children}
            </main>
            <footer className="border-t border-border bg-background py-6">
                <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
                    © {new Date().getFullYear()} Soporte Monalisa. Todos los derechos reservados.
                </div>
            </footer>
        </div>
    )
}
