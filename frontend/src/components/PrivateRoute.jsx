// ============================================================
// components/PrivateRoute.jsx
// Protege páginas privadas: sem sessão envia para o login.
// Com adminOnly, exige também o papel de administrador.
// ============================================================
import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function PrivateRoute({ children, adminOnly = false }) {
  const { autenticado, admin } = useAuth();
  const localizacao = useLocation();

  if (!autenticado) {
    return <Navigate to="/login" state={{ de: localizacao.pathname }} replace />;
  }

  if (adminOnly && !admin) {
    return (
      <section className="secao">
        <div className="container estado-vazio">
          <h1>Acesso restrito</h1>
          <p>
            Apenas administradores podem gerir destinos e monumentos. Inicia sessão com uma
            conta de administrador para aceder a esta área.
          </p>
          <Link to="/" className="botao">
            Voltar ao início
          </Link>
        </div>
      </section>
    );
  }

  return children;
}
