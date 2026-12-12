// ============================================================
// pages/Contactos.jsx
// Formulário de contacto com validação no frontend.
// Os dados de contacto são fictícios (projeto académico).
// ============================================================
import { useState } from 'react';
import Alerta from '../components/Alerta';
import { IconeMail, IconePin, IconeTelefone } from '../components/Icones';

const contactos = [
  {
    icone: <IconeMail />,
    titulo: 'Email',
    valor: 'geral@guiaturistico.pt',
    nota: 'Resposta em até 2 dias úteis'
  },
  {
    icone: <IconeTelefone />,
    titulo: 'Telefone',
    valor: '+351 210 000 000',
    nota: 'Segunda a sexta, 9h–18h'
  },
  {
    icone: <IconePin />,
    titulo: 'Morada',
    valor: 'Rua do Turismo, 12 — Lisboa',
    nota: 'Atendimento com marcação'
  }
];

export default function Contactos() {
  const [formulario, setFormulario] = useState({ nome: '', email: '', mensagem: '' });
  const [erros, setErros] = useState({});
  const [enviado, setEnviado] = useState(false);

  function atualizarCampo(evento) {
    const { name, value } = evento.target;
    setFormulario((atual) => ({ ...atual, [name]: value }));
    setErros((atuais) => ({ ...atuais, [name]: '' }));
    setEnviado(false);
  }

  function validar() {
    const novosErros = {};

    if (formulario.nome.trim().length < 2) {
      novosErros.nome = 'Indique o seu nome.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formulario.email.trim())) {
      novosErros.email = 'Indique um email válido.';
    }
    if (formulario.mensagem.trim().length < 10) {
      novosErros.mensagem = 'Escreva uma mensagem com pelo menos 10 caracteres.';
    }

    return novosErros;
  }

  function enviar(evento) {
    evento.preventDefault();
    const novosErros = validar();
    setErros(novosErros);

    if (Object.keys(novosErros).length > 0) {
      return;
    }

    // Não existe servidor de email neste projeto académico:
    // o envio é simulado e os dados ficam apenas no estado da página.
    setEnviado(true);
    setFormulario({ nome: '', email: '', mensagem: '' });
  }

  return (
    <>
      <section className="pagina-cabecalho">
        <div className="container">
          <span className="etiqueta">Contactos</span>
          <h1>Fala connosco.</h1>
          <p>
            Tens uma sugestão de destino, uma dúvida ou encontraste alguma informação
            incorreta? Envia-nos uma mensagem.
          </p>
        </div>
      </section>

      <section className="secao secao-compacta">
        <div className="container contactos-grelha">
          <div className="contactos-formulario">
            <h2>Enviar mensagem</h2>
            <p className="texto-suave">
              Preenche os três campos abaixo. O formulário é demonstrativo e não envia
              email real.
            </p>

            {enviado && (
              <Alerta tipo="sucesso">
                Mensagem recebida! Obrigado pelo contacto. (Envio simulado para efeitos
                do projeto.)
              </Alerta>
            )}

            <form onSubmit={enviar} noValidate>
              <div className="campo">
                <label htmlFor="nome">Nome</label>
                <input
                  id="nome"
                  name="nome"
                  type="text"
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
                  value={formulario.email}
                  onChange={atualizarCampo}
                  placeholder="nome@exemplo.pt"
                  aria-invalid={Boolean(erros.email)}
                />
                {erros.email && <span className="erro-campo">{erros.email}</span>}
              </div>

              <div className="campo">
                <label htmlFor="mensagem">Mensagem</label>
                <textarea
                  id="mensagem"
                  name="mensagem"
                  rows="6"
                  value={formulario.mensagem}
                  onChange={atualizarCampo}
                  placeholder="Escreve aqui a tua mensagem..."
                  aria-invalid={Boolean(erros.mensagem)}
                />
                {erros.mensagem && <span className="erro-campo">{erros.mensagem}</span>}
              </div>

              <button type="submit" className="botao">
                Enviar mensagem
              </button>
            </form>
          </div>

          <aside className="contactos-informacao">
            <h2>Informações de contacto</h2>
            <p className="texto-suave">Dados fictícios usados apenas neste projeto.</p>

            <div className="lista-contactos">
              {contactos.map((contacto) => (
                <div key={contacto.titulo} className="item-contacto">
                  <span className="item-contacto-icone">{contacto.icone}</span>
                  <div>
                    <strong>{contacto.titulo}</strong>
                    <span>{contacto.valor}</span>
                    <small>{contacto.nota}</small>
                  </div>
                </div>
              ))}
            </div>

            <div className="contactos-horario">
              <strong>Horário de atendimento</strong>
              <p>Segunda a sexta: 9h00–18h00</p>
              <p>Sábado: 10h00–13h00</p>
              <p>Domingo: encerrado</p>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
