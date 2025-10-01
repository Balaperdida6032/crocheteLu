import { createServerSupabaseClient } from "@/lib/supabase/server";
import { Header, type HeaderNavItem } from "./header";

const navItems: HeaderNavItem[] = [
  { href: "/coleccion", label: "Coleccion" }, 
  { href: "/pedido", label: "Realizar Pedido" },
];

export async function MainHeader() {
  const supabase = await createServerSupabaseClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  const user = session?.user;
  
  // Verificar si el usuario es admin
  const isAdmin = user?.user_metadata?.role === 'admin' || 
                  user?.user_metadata?.is_admin === true ||
                  user?.email === 'bartaburuagustin@gmail.com' ||
                  user?.email === 'lsouto991@gmail.com';

  return (
    <Header 
      navItems={navItems}
      user={user}
      isAdmin={isAdmin}
    />
  );
}