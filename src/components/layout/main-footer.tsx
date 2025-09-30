export function MainFooter() {
  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-6 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <p>&copy; {new Date().getFullYear()} Crochetelu. Todos los derechos reservados.</p>
        <div className="flex items-center gap-4">
          <a className="hover:text-foreground" href="mailto:hola@crochetelu.com">
            Contacto
          </a>
          <a className="hover:text-foreground" href="#terminos">
            Terminos
          </a>
          <a className="hover:text-foreground" href="#privacidad">
            Privacidad
          </a>
        </div>
      </div>
    </footer>
  );
}
