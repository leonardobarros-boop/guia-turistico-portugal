// ============================================================
// components/PrivateRoute.jsx
// Protege páginas de gestão: se não houver sessão, envia o
// utilizador para o login e guarda a página que ele queria abrir.
// ============================================================
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function PrivateRoute({ children }) {
  const { autenticado } = useAuth();
  const localizacao = useLocation();

  if (!autenticado) {
    return <Navigate to="/login" state={{ de: localizacao.pathname }} replace />;
  }

  return children;
}
