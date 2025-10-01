import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Home, Search } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-indigo-50 flex items-center justify-center px-6">
      <div className="max-w-md w-full text-center space-y-8">
        {/* Ícono 404 con animación */}
        <div className="relative">
          <div className="absolute inset-0 bg-pink-100 rounded-full animate-pulse opacity-30"></div>
          <div className="relative bg-gradient-to-r from-pink-500 to-purple-600 rounded-full p-8 mx-auto w-32 h-32 flex items-center justify-center">
            <span className="text-4xl font-bold text-white">404</span>
          </div>
        </div>

        {/* Contenido principal */}
        <div className="space-y-4">
          <h1 className="text-3xl font-bold text-gray-800">
            Página no encontrada
          </h1>
          <p className="text-lg text-gray-600">
            La página que buscas no existe o fue movida a otra ubicación.
          </p>
          <p className="text-sm text-gray-500">
            Pero no te preocupes, tenemos muchas otras cosas interesantes para ti.
          </p>
        </div>

        {/* Botones de acción */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Button asChild className="flex-1 bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white">
            <Link href="/">
              <Home className="w-4 h-4 mr-2" />
              Ir al inicio
            </Link>
          </Button>
          <Button asChild variant="outline" className="flex-1">
            <Link href="/coleccion">
              <Search className="w-4 h-4 mr-2" />
              Ver colección
            </Link>
          </Button>
        </div>

        {/* Navegación adicional */}
        <div className="pt-4 border-t border-gray-200">
          <div className="flex flex-wrap justify-center gap-4 text-sm">
            <Link href="/coleccion" className="text-pink-600 hover:text-pink-700 underline">
              Colección
            </Link>
            <Link href="/pedido" className="text-pink-600 hover:text-pink-700 underline">
              Realizar Pedido
            </Link>
            <Link href="https://wa.me/598091656595" className="text-pink-600 hover:text-pink-700 underline" target="_blank" rel="noopener noreferrer">
              Contacto
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
