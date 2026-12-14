// ============================================================
// pages/Login.jsx
// Formulário de início de sessão. Após o login, o AuthContext
// guarda o token e o utilizador em localStorage.
// ============================================================
import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import Alerta from '../components/Alerta';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { autenticado, entrar } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const destino = location.state?.de || '/';

  const [email, setEmail] = useState('demo@guia.pt');
  const [password, setPassword] = useState('123456');
  const [erro, setErro] = useState('');
  const [aEnviar, setAEnviar] = useState(false);

  if (autenticado) {
    return <Navigate to="/" replace />;
  }

  async function submeter(evento) {
    evento.preventDefault();
    setErro('');
    setAEnviar(true);

    try {
      await entrar(email.trim(), password);
      navigate(destino, { replace: true });
    } catch (falha) {
      setErro(falha.message);
    } finally {
      setAEnviar(false);
    }
  }

  return (
    <section className="pagina-auth">
      <div className="container auth-grelha">
        <div className="auth-lado">
          <span className="etiqueta-clara">A tua conta</span>
          <h2>Guarda os destinos que queres visitar.</h2>
          <p>
            Inicia sessão para adicionares destinos e monumentos aos favoritos.
            A gestão do guia é exclusiva do administrador.
          </p>
          <div className="auth-lado-imagem">
            <img src="/imagens/sintra.jpg" alt="Palácio da Pena, em Sintra" loading="lazy" />
          </div>
        </div>

        <div className="auth-cartao">
          <span className="etiqueta">Bem-vindo de volta</span>
          <h1>Iniciar sessão</h1>
          <p className="texto-suave">
            Introduz os teus dados para continuares.
          </p>

          <Alerta tipo="erro">{erro}</Alerta>

          <form onSubmit={submeter} noValidate>
            <div className="campo">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(evento) => setEmail(evento.target.value)}
                placeholder="nome@exemplo.pt"
                required
              />
            </div>

            <div className="campo">
              <label htmlFor="password">Palavra-passe</label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(evento) => setPassword(evento.target.value)}
                placeholder="A tua palavra-passe"
                required
              />
            </div>

            <button type="submit" className="botao botao-bloco" disabled={aEnviar}>
              {aEnviar ? 'A entrar...' : 'Entrar'}
            </button>
          </form>

          <p className="auth-rodape">
            Ainda não tens conta? <Link to="/registo">Criar conta</Link>
          </p>

          <div className="credenciais-demo">
            <strong>Contas de teste</strong>
            <span>Admin: demo@guia.pt / 123456</span>
            <span>Utilizador: maria@guia.pt / 123456</span>
          </div>
        </div>
      </div>
    </section>
  );
}
