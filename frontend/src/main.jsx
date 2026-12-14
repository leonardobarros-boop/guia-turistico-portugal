import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import { FavoritosProvider } from './context/FavoritosContext';
import './index.css';

// main.jsx é o ponto de entrada do React.
// BrowserRouter permite a navegação entre páginas sem recarregar o site.
// AuthProvider disponibiliza a sessão do utilizador a toda a aplicação.
// FavoritosProvider depende da sessão, por isso fica por dentro.
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <FavoritosProvider>
          <App />
        </FavoritosProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
