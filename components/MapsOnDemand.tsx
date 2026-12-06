"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

const InteractiveMap = dynamic(() => import("@/components/InteractiveMaps"), {
  ssr: false,
  loading: () => <div className="map-message" role="status" aria-live="polite">Carregando mapa territorial do Acre…</div>,
});

export default function MapsOnDemand() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;
    if (!("IntersectionObserver" in window)) {
      setShouldLoad(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setShouldLoad(true);
        observer.disconnect();
      }
    }, { rootMargin: "350px 0px" });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef} className="interactive-maps section-pad" id="mapas" aria-label="Navegação territorial do Acre">
      {shouldLoad ? (
        <InteractiveMap />
      ) : (
        <div className="wrap map-placeholder">
          <div className="section-heading map-heading">
            <div><span className="section-kicker">NAVEGAÇÃO TERRITORIAL</span><h2>Explore o Acre<br /><em>pelo mapa.</em></h2></div>
            <p>O mapa interativo dos 22 municípios será carregado quando esta área estiver próxima da tela.</p>
          </div>
          <div className="map-message" style={{ minHeight: 180 }}>Mapa territorial do Acre · Limites oficiais do IBGE</div>
        </div>
      )}
    </div>
  );
}
