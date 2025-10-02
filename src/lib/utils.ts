import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Lista centralizada de emails de administradores
 */
export const ADMIN_EMAILS = [
  'bartaburuagustin@gmail.com',
  'admin@crochetelu.com',
  'lsouto991@gmail.com',
  'madebyluoriginal@gmail.com'
] as const;

/**
 * Verifica si un usuario es administrador basado en sus metadatos y email
 */
export function isUserAdmin(user: {
  email?: string | null;
  user_metadata?: Record<string, unknown>;
  app_metadata?: Record<string, unknown>;
}): boolean {
  if (!user?.email) return false;

  // Verificar por email específico
  if (ADMIN_EMAILS.includes(user.email as (typeof ADMIN_EMAILS)[number])) {
    return true;
  }

  // Verificar por roles en metadata
  const userRole = user.user_metadata?.role || user.app_metadata?.role;
  const isAdminFlag = user.user_metadata?.is_admin || user.app_metadata?.is_admin;

  return userRole === 'admin' || isAdminFlag === true;
}