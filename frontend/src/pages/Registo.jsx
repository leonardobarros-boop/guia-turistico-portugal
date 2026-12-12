// ============================================================
// pages/Registo.jsx
// Criação de conta. Depois do registo, o utilizador fica
// automaticamente autenticado (a API devolve logo um token).
// ============================================================
import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import Alerta from '../components/Alerta';
import { useAuth } from '../context/AuthContext';

export default function Registo() {
  const { autenticado, registar } = useAuth();
  const navigate = useNavigate();

  const [formulario, setFormulario] = useState({
    nome: '',
    email: '',
    password: '',
    confirmar: ''
  });
  const [erros, setErros] = useState({});
  const [erro, setErro] = useState('');
  const [aEnviar, setAEnviar] = useState(false);

  if (autenticado) {
    return <Navigate to="/gestao" replace />;
  }

  function atualizarCampo(evento) {
    const { name, value } = evento.target;
    setFormulario((atual) => ({ ...atual, [name]: value }));
    setErros((atuais) => ({ ...atuais, [name]: '' }));
    setErro('');
  }

  function validar() {
    const novosErros = {};

    if (formulario.nome.trim().length < 2) {
      novosErros.nome = 'Indique um nome com pelo menos 2 caracteres.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formulario.email.trim())) {
      novosErros.email = 'Indique um email válido.';
    }
    if (formulario.password.length < 6) {
      novosErros.password = 'A palavra-passe deve ter pelo menos 6 caracteres.';
    }
    if (formulario.password !== formulario.confirmar) {
      novosErros.confirmar = 'As palavras-passe não coincidem.';
    }

    return novosErros;
  }

  async function submeter(evento) {
    evento.preventDefault();
    setErro('');
    const novosErros = validar();
    setErros(novosErros);

    if (Object.keys(novosErros).length > 0) {
      return;
    }

    setAEnviar(true);
    try {
      await registar(formulario.nome.trim(), formulario.email.trim(), formulario.password);
      navigate('/gestao', { replace: true });
    } catch (falha) {
      setErro(falha.message);
    } finally {
      setAEnviar(false);
    }
  }

  return (
    <section className="pagina-auth">
      <div className="container auth-grelha">
        <div className="auth-lado auth-lado-registo">
          <span className="etiqueta-clara">Junta-te ao guia</span>
          <h2>Uma conta para manter os destinos sempre atualizados.</h2>
          <p>
            Cria a tua conta em segundos. Depois podes adicionar novos destinos,
            monumentos e descrições ao guia.
          </p>
          <div className="auth-lado-imagem">
            <img src="/imagens/porto.jpg" alt="Ribeira do Porto e o rio Douro" loading="lazy" />
          </div>
        </div>

        <div className="auth-cartao">
          <span className="etiqueta">Primeira visita?</span>
          <h1>Criar conta</h1>
          <p className="texto-suave">Preenche os dados abaixo para começares.</p>

          <Alerta tipo="erro">{erro}</Alerta>

          <form onSubmit={submeter} noValidate>
            <div className="campo">
              <label htmlFor="nome">Nome</label>
              <input
                id="nome"
                name="nome"
                type="text"
                autoComplete="name"
                value={formulario.nome}
                onChange={atualizarCampo}
                placeholder="O teu nome"
                aria-invalid={Boolean(erros.nome)}
              />
              {erros.nome && <span className="erro-campo">{erros.nome}</span>}
            </div>

            <div className="campo">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                value={formulario.email}
                onChange={atualizarCampo}
                placeholder="nome@exemplo.pt"
                aria-invalid={Boolean(erros.email)}
              />
              {erros.email && <span className="erro-campo">{erros.email}</span>}
            </div>

            <div className="campo">
              <label htmlFor="password">Palavra-passe</label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                value={formulario.password}
                onChange={atualizarCampo}
                placeholder="Mínimo 6 caracteres"
                aria-invalid={Boolean(erros.password)}
              />
              {erros.password && <span className="erro-campo">{erros.password}</span>}
            </div>

            <div className="campo">
              <label htmlFor="confirmar">Confirmar palavra-passe</label>
              <input
                id="confirmar"
                name="confirmar"
                type="password"
                autoComplete="new-password"
                value={formulario.confirmar}
                onChange={atualizarCampo}
                placeholder="Repete a palavra-passe"
                aria-invalid={Boolean(erros.confirmar)}
              />
              {erros.confirmar && <span className="erro-campo">{erros.confirmar}</span>}
            </div>

            <button type="submit" className="botao botao-bloco" disabled={aEnviar}>
              {aEnviar ? 'A criar conta...' : 'Criar conta'}
            </button>
          </form>

          <p className="auth-rodape">
            Já tens conta? <Link to="/login">Iniciar sessão</Link>
          </p>
        </div>
      </div>
    </section>
  );
}
