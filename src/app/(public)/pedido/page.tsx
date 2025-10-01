import Link from "next/link";
import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { Heart, Scissors, Circle } from "lucide-react";

export const metadata: Metadata = {
  title: "Realizar Pedido Personalizado",
  description: "¿Te encanta alguna pieza de nuestra colección? Contáctanos para realizar tu pedido personalizado de crochet. Tejemos cada pieza con amor y dedicación.",
  keywords: [
    "pedido personalizado crochet",
    "crochet a medida",
    "pedido crochet Uruguay",
    "ropa personalizada",
    "tejido artesanal personalizado"
  ],
  openGraph: {
    title: "Realizar Pedido Personalizado | Crochetelu",
    description: "Contáctanos para realizar tu pedido personalizado de crochet. Tejemos cada pieza con amor y dedicación.",
    url: "https://crochetelu.com/pedido",
    images: [
      {
        url: "/pedido-og.jpg",
        width: 1200,
        height: 630,
        alt: "Realizar Pedido Personalizado - Crochetelu",
      },
    ],
  },
  twitter: {
    title: "Realizar Pedido Personalizado | Crochetelu",
    description: "Contáctanos para realizar tu pedido personalizado de crochet.",
    images: ["/pedido-twitter.jpg"],
  },
};

export default function PedidoPage() {
  return (
    <div className="relative min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-indigo-50 overflow-hidden">
      {/* Elementos decorativos de fondo */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Patrones de crochet decorativos */}
        <div className="absolute top-10 left-10 animate-fade-in-slow">
          <div className="w-16 h-16 border-4 border-pink-200 rounded-full opacity-60"></div>
          <div className="w-12 h-12 border-4 border-purple-200 rounded-full absolute -top-2 -right-2 opacity-40"></div>
        </div>
        
        <div className="absolute top-32 right-20 animate-fade-in-slow" style={{ animationDelay: '0.5s' }}>
          <div className="w-20 h-20 border-4 border-indigo-200 rounded-full opacity-50"></div>
          <div className="w-8 h-8 border-4 border-pink-200 rounded-full absolute -bottom-2 -left-2 opacity-60"></div>
        </div>
        
        <div className="absolute bottom-20 left-16 animate-fade-in-slow" style={{ animationDelay: '1s' }}>
          <div className="w-14 h-14 border-4 border-purple-200 rounded-full opacity-45"></div>
          <div className="w-10 h-10 border-4 border-indigo-200 rounded-full absolute -top-1 -right-1 opacity-55"></div>
        </div>
        
        <div className="absolute bottom-32 right-12 animate-fade-in-slow" style={{ animationDelay: '1.5s' }}>
          <div className="w-18 h-18 border-4 border-pink-200 rounded-full opacity-40"></div>
          <div className="w-6 h-6 border-4 border-purple-200 rounded-full absolute -bottom-1 -right-1 opacity-65"></div>
        </div>

        {/* Iconos de crochet flotantes */}
        <div className="absolute top-1/4 left-1/4 animate-float">
          <Circle className="w-8 h-8 text-pink-300 opacity-60" />
        </div>
        
        <div className="absolute top-1/3 right-1/3 animate-float" style={{ animationDelay: '0.8s' }}>
          <Scissors className="w-6 h-6 text-purple-300 opacity-50" />
        </div>
        
        <div className="absolute bottom-1/3 left-1/3 animate-float" style={{ animationDelay: '1.2s' }}>
          <Heart className="w-7 h-7 text-indigo-300 opacity-55" />
        </div>
        
        <div className="absolute bottom-1/4 right-1/4 animate-float" style={{ animationDelay: '0.6s' }}>
          <Circle className="w-5 h-5 text-pink-300 opacity-45" />
        </div>
      </div>

      {/* Contenido principal */}
      <div className="relative z-10 flex items-center justify-center min-h-screen px-6">
        <div className="text-center space-y-8 animate-fade-in">
          <div className="space-y-4">
            <h1 className="text-5xl md:text-6xl font-bold text-gray-800 mb-4">
              Realizar Pedido
            </h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
              ¿Te encanta alguna pieza de nuestra colección? ¡Contáctanos para realizar tu pedido personalizado!
            </p>
            <p className="text-lg text-gray-500 max-w-xl mx-auto">
              Tejemos cada pieza con amor y dedicación, especialmente para ti.
            </p>
          </div>

          <div className="pt-8">
            <Button
              asChild
              size="lg"
              className="bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white px-12 py-6 text-xl font-semibold rounded-full shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
            >
              <Link
                href="https://wa.me/598091656595?text=Hola! Me interesa realizar un pedido personalizado de crochet. ¿Podrías ayudarme?"
                target="_blank"
                rel="noopener noreferrer"
              >
                Realizar Pedido
              </Link>
            </Button>
          </div>

          <div className="pt-4">
            <p className="text-sm text-gray-400">
              Haz clic para abrir WhatsApp y comenzar tu pedido
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
