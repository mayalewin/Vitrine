'use client';

import { useEffect, useRef } from 'react';

// As telas são montadas pelo motor que veio do protótipo (src/vitrine/engine.js).
// Ele só roda no navegador, por isso é carregado aqui dentro do useEffect.
export default function VitrineApp() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let alive = true;
    import('@/vitrine/engine').then((m) => {
      if (alive && root.current) m.mount(root.current);
    });
    return () => {
      alive = false;
    };
  }, []);

  return (
    <div id="app" ref={root}>
      <div className="boot" aria-live="polite">
        Abrindo a Vitrine...
      </div>
    </div>
  );
}
