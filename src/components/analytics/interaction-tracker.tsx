"use client";

import { useEffect } from "react";
// import { createClientSupabase } from "@/lib/supabase/client";

// interface InteractionData {
//   event_type: string;
//   element_type?: string;
//   element_id?: string;
//   element_text?: string;
//   page_url: string;
//   timestamp: string;
//   session_id?: string;
//   user_id?: string;
//   metadata?: Record<string, unknown>;
// }

export function InteractionTracker() {
  useEffect(() => {
    // Temporalmente deshabilitado
    /*
    const trackInteraction = async () => {
      try {
        // const supabase = createClientSupabase();
        
        // Temporalmente comentado hasta que se configure la tabla en Supabase
        // const { error} = await supabase
        //   .from('user_interactions')
        //   .insert([eventData]);

        // if (error) {
        //   console.error('Error tracking interaction:', error);
        // }
      } catch (error) {
        console.error('Error in interaction tracking:', error);
      }
    };
    */

    /*
    // Track clicks on important elements
    const handleClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      
      // Only track clicks on interactive elements
      if (target.matches('button, a, [role="button"], input[type="button"], input[type="submit"]')) {
        const sessionId = sessionStorage.getItem('session_id');
        
        trackInteraction({
          event_type: 'click',
          element_type: target.tagName.toLowerCase(),
          element_id: target.id || undefined,
          element_text: target.textContent?.trim().substring(0, 100) || undefined,
          page_url: window.location.href,
          timestamp: new Date().toISOString(),
          session_id: sessionId || undefined,
          metadata: {
            x: event.clientX,
            y: event.clientY,
            button: event.button,
          }
        });
      }
    };
    */

    /*
    // Track form submissions
    const handleSubmit = (event: SubmitEvent) => {
      const target = event.target as HTMLFormElement;
      const sessionId = sessionStorage.getItem('session_id');
      
      trackInteraction({
        event_type: 'form_submit',
        element_type: 'form',
        element_id: target.id || undefined,
        page_url: window.location.href,
        timestamp: new Date().toISOString(),
        session_id: sessionId || undefined,
        metadata: {
          form_action: target.action,
          form_method: target.method,
        }
      });
    };
    */

    /*
    // Track scroll depth
    let maxScrollDepth = 0;
    const handleScroll = () => {
      const scrollDepth = Math.round((window.scrollY / (document.body.scrollHeight - window.innerHeight)) * 100);
      
      if (scrollDepth > maxScrollDepth) {
        maxScrollDepth = scrollDepth;
        
        // Track milestone scroll depths
        if ([25, 50, 75, 90, 100].includes(scrollDepth)) {
          const sessionId = sessionStorage.getItem('session_id');
          
          trackInteraction({
            event_type: 'scroll_depth',
            page_url: window.location.href,
            timestamp: new Date().toISOString(),
            session_id: sessionId || undefined,
            metadata: {
              scroll_depth: scrollDepth,
            }
          });
        }
      }
    };
    */

    /*
    // Track time on page
    const startTime = Date.now();
    const trackTimeOnPage = () => {
      const timeOnPage = Math.round((Date.now() - startTime) / 1000);
      const sessionId = sessionStorage.getItem('session_id');
      
      trackInteraction({
        event_type: 'time_on_page',
        page_url: window.location.href,
        timestamp: new Date().toISOString(),
        session_id: sessionId || undefined,
        metadata: {
          time_seconds: timeOnPage,
        }
      });
    };
    */

    /*
    // Add event listeners
    document.addEventListener('click', handleClick);
    document.addEventListener('submit', handleSubmit);
    window.addEventListener('scroll', handleScroll, { passive: true });

    // Track time on page when user leaves
    window.addEventListener('beforeunload', trackTimeOnPage);
    window.addEventListener('pagehide', trackTimeOnPage);

    // Cleanup
    return () => {
      document.removeEventListener('click', handleClick);
      document.removeEventListener('submit', handleSubmit);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('beforeunload', trackTimeOnPage);
      window.removeEventListener('pagehide', trackTimeOnPage);
    };
    */
  }, []);

  return null; // This component doesn't render anything
}
