"use client";

import { useEffect } from "react";
import { createClientSupabase } from "@/lib/supabase/client";

interface PageViewData {
  page_url: string;
  page_title: string;
  referrer?: string;
  user_agent?: string;
  timestamp: string;
  session_id?: string;
  user_id?: string;
}

export function PageViewTracker() {
  useEffect(() => {
    const trackPageView = async () => {
      try {
        const supabase = createClientSupabase();
        
        // Obtener información de la sesión
        const { data: { session } } = await supabase.auth.getSession();
        
        // Generar session_id único si no existe
        let sessionId = sessionStorage.getItem('session_id');
        if (!sessionId) {
          sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
          sessionStorage.setItem('session_id', sessionId);
        }

        // Recopilar datos de la página
        const pageData: PageViewData = {
          page_url: window.location.href,
          page_title: document.title,
          referrer: document.referrer || undefined,
          user_agent: navigator.userAgent,
          timestamp: new Date().toISOString(),
          session_id: sessionId,
          user_id: session?.user?.id || undefined,
        };

        // Enviar a Supabase
        // Temporalmente comentado hasta que se configure la tabla en Supabase
        // const { error } = await supabase
        //   .from('page_views')
        //   .insert([pageData]);

        // if (error) {
        //   console.error('Error tracking page view:', error);
        // } else {
        //   console.log('Page view tracked successfully');
        // }
      } catch (error) {
        console.error('Error in page view tracking:', error);
      }
    };

    // Track initial page view
    trackPageView();

    // Track page views on route changes (for SPA navigation)
    const handleRouteChange = () => {
      setTimeout(trackPageView, 100); // Small delay to ensure new page is loaded
    };

    // Listen for popstate events (back/forward navigation)
    window.addEventListener('popstate', handleRouteChange);

    // Cleanup
    return () => {
      window.removeEventListener('popstate', handleRouteChange);
    };
  }, []);

  return null; // This component doesn't render anything
}