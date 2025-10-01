"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface TermsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  type: "terms" | "privacy";
}

export function TermsModal({ open, onOpenChange, type }: TermsModalProps) {
  const isTerms = type === "terms";
  
  const title = isTerms ? "Términos y Condiciones" : "Política de Privacidad";
  
  const content = isTerms ? (
    <div className="space-y-4 text-sm">
      <h3 className="font-semibold">1. Aceptación de los Términos</h3>
      <p>
        Al acceder y utilizar el sitio web de Crochetelu, usted acepta estar sujeto a estos términos y condiciones de uso.
      </p>
      
      <h3 className="font-semibold">2. Descripción del Servicio</h3>
      <p>
        Crochetelu es una plataforma de comercio electrónico que ofrece productos de crochet artesanales y sostenibles.
      </p>
      
      <h3 className="font-semibold">3. Cuentas de Usuario</h3>
      <p>
        Para realizar compras, debe crear una cuenta proporcionando información precisa y actualizada. Es responsable de mantener la confidencialidad de su contraseña.
      </p>
      
      <h3 className="font-semibold">4. Productos y Precios</h3>
      <p>
        Todos los productos son artesanales y pueden tener pequeñas variaciones. Los precios están sujetos a cambios sin previo aviso.
      </p>
      
      <h3 className="font-semibold">5. Pagos y Envíos</h3>
      <p>
        Los pagos se procesan de forma segura. Los tiempos de entrega pueden variar según la disponibilidad del producto y la ubicación.
      </p>
      
      <h3 className="font-semibold">6. Devoluciones y Cambios</h3>
      <p>
        Aceptamos devoluciones dentro de los 7 días posteriores a la entrega, siempre que el producto esté en condiciones originales.
      </p>
      
      <h3 className="font-semibold">7. Limitación de Responsabilidad</h3>
      <p>
        Crochetelu no será responsable por daños indirectos, incidentales o consecuenciales que puedan surgir del uso de nuestros productos.
      </p>
      
      <h3 className="font-semibold">8. Modificaciones</h3>
      <p>
        Nos reservamos el derecho de modificar estos términos en cualquier momento. Los cambios entrarán en vigor inmediatamente después de su publicación.
      </p>
      
      <h3 className="font-semibold">9. Contacto</h3>
      <p>
        Para cualquier consulta sobre estos términos, puede contactarnos a través de WhatsApp al +598 091656595.
      </p>
    </div>
  ) : (
    <div className="space-y-4 text-sm">
      <h3 className="font-semibold">1. Información que Recopilamos</h3>
      <p>
        Recopilamos información que nos proporciona directamente, como su nombre, dirección de correo electrónico, dirección de envío y información de pago.
      </p>
      
      <h3 className="font-semibold">2. Cómo Utilizamos su Información</h3>
      <p>
        Utilizamos su información para procesar pedidos, comunicarnos con usted sobre su cuenta y pedidos, y mejorar nuestros servicios.
      </p>
      
      <h3 className="font-semibold">3. Compartir Información</h3>
      <p>
        No vendemos, alquilamos ni compartimos su información personal con terceros, excepto cuando sea necesario para procesar su pedido o cumplir con la ley.
      </p>
      
      <h3 className="font-semibold">4. Seguridad de los Datos</h3>
      <p>
        Implementamos medidas de seguridad técnicas y organizativas para proteger su información personal contra acceso no autorizado, alteración, divulgación o destrucción.
      </p>
      
      <h3 className="font-semibold">5. Cookies y Tecnologías Similares</h3>
      <p>
        Utilizamos cookies para mejorar su experiencia en nuestro sitio web, recordar sus preferencias y analizar el tráfico del sitio.
      </p>
      
      <h3 className="font-semibold">6. Sus Derechos</h3>
      <p>
        Tiene derecho a acceder, corregir, eliminar o restringir el procesamiento de su información personal. Puede ejercer estos derechos contactándonos directamente.
      </p>
      
      <h3 className="font-semibold">7. Retención de Datos</h3>
      <p>
        Conservamos su información personal solo durante el tiempo necesario para cumplir con los propósitos descritos en esta política.
      </p>
      
      <h3 className="font-semibold">8. Menores de Edad</h3>
      <p>
        Nuestros servicios no están dirigidos a menores de 18 años. No recopilamos conscientemente información personal de menores.
      </p>
      
      <h3 className="font-semibold">9. Cambios en esta Política</h3>
      <p>
        Podemos actualizar esta política de privacidad ocasionalmente. Le notificaremos sobre cambios significativos publicando la nueva política en nuestro sitio web.
      </p>
      
      <h3 className="font-semibold">10. Contacto</h3>
      <p>
        Si tiene preguntas sobre esta política de privacidad, puede contactarnos a través de WhatsApp al +598 091656595.
      </p>
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">{title}</DialogTitle>
        </DialogHeader>
        <div className="mt-4">
          {content}
        </div>
      </DialogContent>
    </Dialog>
  );
}
