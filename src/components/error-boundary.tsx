"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";
import Link from "next/link";

interface ErrorBoundaryProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorBoundary({ error, reset }: ErrorBoundaryProps) {
  useEffect(() => {
    // Log del error para debugging
    console.error("Error capturado por ErrorBoundary:", error);
  }, [error]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-indigo-50 flex items-center justify-center px-6">
      <div className="max-w-md w-full text-center space-y-8">
        {/* Ícono de error con animación */}
        <div className="relative">
          <div className="absolute inset-0 bg-red-100 rounded-full animate-ping opacity-20"></div>
          <div className="relative bg-red-500 rounded-full p-6 mx-auto w-24 h-24 flex items-center justify-center">
            <AlertTriangle className="w-12 h-12 text-white" />
          </div>
        </div>

        {/* Contenido principal */}
        <div className="space-y-4">
          <h1 className="text-3xl font-bold text-gray-800">
            ¡Oops! Algo salió mal
          </h1>
          <p className="text-lg text-gray-600">
            Parece que algo se rompió en nuestro sitio. No te preocupes, estamos trabajando para solucionarlo.
          </p>
          <p className="text-sm text-gray-500">
            Si el problema persiste, por favor contáctanos.
          </p>
        </div>

        {/* Información técnica (solo en desarrollo) */}
        {process.env.NODE_ENV === "development" && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-left">
            <h3 className="font-semibold text-red-800 mb-2">Información del error:</h3>
            <p className="text-sm text-red-700 font-mono break-all">
              {error.message}
            </p>
            {error.digest && (
              <p className="text-xs text-red-600 mt-2">
                ID del error: {error.digest}
              </p>
            )}
          </div>
        )}

        {/* Botones de acción */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Button
            onClick={reset}
            className="flex-1 bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Intentar de nuevo
          </Button>
          <Button asChild variant="outline" className="flex-1">
            <Link href="/">
              <Home className="w-4 h-4 mr-2" />
              Ir al inicio
            </Link>
          </Button>
        </div>

        {/* Información de contacto */}
        <div className="pt-4 border-t border-gray-200">
          <p className="text-sm text-gray-500">
            ¿Necesitas ayuda? Contáctanos por{" "}
            <Link 
              href="https://wa.me/598091656595" 
              className="text-pink-600 hover:text-pink-700 underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              WhatsApp
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
