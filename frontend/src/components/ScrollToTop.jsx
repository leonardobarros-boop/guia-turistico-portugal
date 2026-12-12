// ============================================================
// components/ScrollToTop.jsx
// Sempre que a rota muda, a página volta ao topo.
// ============================================================
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export default function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}
