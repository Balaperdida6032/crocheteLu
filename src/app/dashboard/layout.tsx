import { DashboardHeader } from "@/components/layout/dashboard-header";

// El middleware ya maneja la autenticación y verificación de admin
// No es necesario duplicar esa lógica aquí
export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <DashboardHeader />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">{children}</main>
    </div>
  );
}
