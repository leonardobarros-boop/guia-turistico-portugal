import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import logo from '../assets/logo.svg';
import { IconeFechar, IconeMenu, IconeUtilizador } from './Icones';

const ligacoes = [
  { para: '/', texto: 'Início' },
  { para: '/destinos', texto: 'Destinos' },
  { para: '/monumentos', texto: 'Monumentos' },
  { para: '/contactos', texto: 'Contactos' }
];

function classeLigacao({ isActive }) {
  return isActive ? 'ligacao ligacao-ativa' : 'ligacao';
}

export default function Navbar() {
  const [menuAberto, setMenuAberto] = useState(false);
  const { autenticado, admin, utilizador, sair } = useAuth();
  const navigate = useNavigate();

  function fecharMenu() {
    setMenuAberto(false);
  }

  function terminarSessao() {
    sair();
    fecharMenu();
    navigate('/');
  }

  return (
    <header className="navbar">
      <div className="navbar-interior container">
        <Link to="/" className="marca" onClick={fecharMenu} aria-label="Guia Turístico de Portugal — página inicial">
          <img src={logo} alt="" className="marca-logo" />
          <span className="marca-texto">
            <strong>Guia</strong>
            <span>Turístico de Portugal</span>
          </span>
        </Link>

        <button
          type="button"
          className="menu-botao"
          onClick={() => setMenuAberto((aberto) => !aberto)}
          aria-label={menuAberto ? 'Fechar menu' : 'Abrir menu'}
          aria-expanded={menuAberto}
          aria-controls="menu-principal"
        >
          {menuAberto ? <IconeFechar /> : <IconeMenu />}
        </button>

        <nav id="menu-principal" className={`menu${menuAberto ? ' menu-aberto' : ''}`} aria-label="Navegação principal">
          <div className="menu-ligacoes">
            {ligacoes.map((ligacao) => (
              <NavLink
                key={ligacao.para}
                to={ligacao.para}
                end={ligacao.para === '/'}
                className={classeLigacao}
                onClick={fecharMenu}
              >
                {ligacao.texto}
              </NavLink>
            ))}
          </div>

          <div className="menu-sessao">
            {autenticado ? (
              <>
                <NavLink to="/favoritos" className={classeLigacao} onClick={fecharMenu}>
                  Favoritos
                </NavLink>
                {admin && (
                  <NavLink to="/gestao" className={classeLigacao} onClick={fecharMenu}>
                    Gestão
                  </NavLink>
                )}
                <span className="utilizador" title={utilizador?.email}>
                  <IconeUtilizador />
                  {utilizador?.nome?.split(' ')[0] || 'Utilizador'}
                </span>
                <button type="button" className="botao botao-pequeno botao-contorno" onClick={terminarSessao}>
                  Sair
                </button>
              </>
            ) : (
              <Link to="/login" className="botao botao-pequeno" onClick={fecharMenu}>
                Entrar
              </Link>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
