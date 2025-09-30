import { MainFooter } from "@/components/layout/main-footer";
import { MainHeader } from "@/components/layout/main-header";

export default function ProfileLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <MainHeader />
      <main className="flex-1 bg-background">
        <div className="mx-auto w-full max-w-5xl px-6 py-12">{children}</div>
      </main>
      <MainFooter />
    </div>
  );
}
