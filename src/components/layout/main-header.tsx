import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isUserAdmin } from "@/lib/utils";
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
  
  // Verificar si el usuario es admin usando función centralizada
  const isAdmin = user ? isUserAdmin(user) : false;

  return (
    <Header 
      navItems={navItems}
      user={user}
      isAdmin={isAdmin}
    />
  );
}