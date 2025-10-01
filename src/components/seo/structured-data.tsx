export function StructuredData() {
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "Crochetelu",
    "alternateName": "Made ByLu",
    "url": "https://crochetelu.com",
    "logo": "https://crochetelu.com/logo.png",
    "description": "Indumentaria tejida a crochet artesanal y sostenible. Hecho en Uruguay con amor y dedicación.",
    "foundingDate": "2024",
    "founder": {
      "@type": "Person",
      "name": "Made ByLu"
    },
    "address": {
      "@type": "PostalAddress",
      "addressCountry": "UY",
      "addressRegion": "Uruguay"
    },
    "contactPoint": {
      "@type": "ContactPoint",
      "telephone": "+598-091656595",
      "contactType": "customer service",
      "availableLanguage": "Spanish"
    },
    "sameAs": [
      "https://www.instagram.com/madebyylu/",
      "https://www.tiktok.com/@madebyyluu"
    ],
    "hasOfferCatalog": {
      "@type": "OfferCatalog",
      "name": "Colección de Crochet",
      "itemListElement": [
        {
          "@type": "Offer",
          "itemOffered": {
            "@type": "Product",
            "name": "Prendas de Crochet",
            "description": "Indumentaria tejida a mano con fibras naturales"
          }
        }
      ]
    }
  };

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "Crochetelu",
    "url": "https://crochetelu.com",
    "description": "E-commerce de indumentaria de crochet artesanal",
    "inLanguage": "es-UY",
    "copyrightYear": "2024",
    "creator": {
      "@type": "Organization",
      "name": "Made ByLu"
    },
    "potentialAction": {
      "@type": "SearchAction",
      "target": "https://crochetelu.com/coleccion?search={search_term_string}",
      "query-input": "required name=search_term_string"
    }
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Inicio",
        "item": "https://crochetelu.com"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "Colección",
        "item": "https://crochetelu.com/coleccion"
      }
    ]
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(organizationSchema),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(websiteSchema),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbSchema),
        }}
      />
    </>
  );
}
