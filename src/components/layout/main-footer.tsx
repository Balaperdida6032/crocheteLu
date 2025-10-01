import { Instagram, MessageCircle } from "lucide-react";
import Link from "next/link";

// Componente SVG personalizado para TikTok
const TikTokIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="currentColor"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
  </svg>
);

export function MainFooter() {
  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:gap-2 sm:px-6 sm:py-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-2">
          <p>&copy; {new Date().getFullYear()} Made ByLu.</p>
          <p className="text-xs">
            Desarrollado por{" "}
            <Link 
              href="https://afdsoftworks.com/" 
              target="_blank" 
              rel="noopener noreferrer"
              className="font-medium text-primary hover:underline transition-colors"
            >
              AFDSoftworks
            </Link>
          </p>
        </div>
        <div className="flex items-center justify-center gap-6 sm:gap-4">
          <Link className="group flex items-center gap-1 transition-all hover:text-foreground" href="mailto:hola@crochetelu.com">
            <MessageCircle className="h-5 w-5 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-12" />
            <span className="sm:hidden text-xs">Contacto</span>
          </Link>
          <Link
            className="group transition-all hover:text-foreground"
            href="https://www.instagram.com/madebyylu/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Síguenos en Instagram"
          >
            <Instagram className="h-5 w-5 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-12" />
          </Link>
          <Link
            className="group transition-all hover:text-foreground"
            href="https://www.tiktok.com/@madebyyluu"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Síguenos en TikTok"
          >
            <TikTokIcon className="h-5 w-5 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-12" />
          </Link>
        </div>
      </div>
    </footer>
  );
}
