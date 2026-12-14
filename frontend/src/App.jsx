// ============================================================
// App.jsx
// Define a estrutura comum (navbar, conteúdo, rodapé) e as rotas
// da aplicação. As rotas /gestao estão protegidas por PrivateRoute.
// ============================================================
import { Route, Routes } from 'react-router-dom';
import Footer from './components/Footer';
import Navbar from './components/Navbar';
import PrivateRoute from './components/PrivateRoute';
import ScrollToTop from './components/ScrollToTop';
import Contactos from './pages/Contactos';
import DestinoDetalhe from './pages/DestinoDetalhe';
import Destinos from './pages/Destinos';
import Favoritos from './pages/Favoritos';
import Gestao from './pages/Gestao';
import GestaoDestino from './pages/GestaoDestino';
import Home from './pages/Home';
import Login from './pages/Login';
import Monumentos from './pages/Monumentos';
import NotFound from './pages/NotFound';
import Registo from './pages/Registo';
import './App.css';

export default function App() {
  return (
    <div className="aplicacao">
      <ScrollToTop />
      <Navbar />

      <main className="conteudo-principal">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/destinos" element={<Destinos />} />
          <Route path="/destinos/:id" element={<DestinoDetalhe />} />
          <Route path="/monumentos" element={<Monumentos />} />
          <Route path="/contactos" element={<Contactos />} />
          <Route path="/login" element={<Login />} />
          <Route path="/registo" element={<Registo />} />

          <Route
            path="/favoritos"
            element={
              <PrivateRoute>
                <Favoritos />
              </PrivateRoute>
            }
          />

          <Route
            path="/gestao"
            element={
              <PrivateRoute adminOnly>
                <Gestao />
              </PrivateRoute>
            }
          />
          <Route
            path="/gestao/destinos/:id"
            element={
              <PrivateRoute adminOnly>
                <GestaoDestino />
              </PrivateRoute>
            }
          />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      <Footer />
    </div>
  );
}
