// ============================================================
// pages/Home.jsx
// Página inicial: imagem de destaque, apresentação do guia,
// vantagens e destinos mais populares (vindos da API).
// ============================================================
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Alerta from '../components/Alerta';
import DestinoCard from '../components/DestinoCard';
import { IconeSeta } from '../components/Icones';
import { apiFetch } from '../services/api';

const vantagens = [
  {
    numero: '01',
    titulo: 'Património único',
    texto: 'Monumentos classificados pela UNESCO, castelos, palácios e cidades com séculos de história.'
  },
  {
    numero: '02',
    titulo: 'Sabores locais',
    texto: 'Da bacalhau à francesinha, dos pastéis de nata ao vinho do Porto, cada região tem uma identidade.'
  },
  {
    numero: '03',
    titulo: 'Paisagens para todos',
    texto: 'Praias atlânticas, serras, planícies alentejanas e ilhas: há sempre um novo lugar para descobrir.'
  }
];

export default function Home() {
  const [destinos, setDestinos] = useState([]);
  const [estado, setEstado] = useState('a-carregar');
  const [erro, setErro] = useState('');

  async function carregarDestaques() {
    setEstado('a-carregar');
    setErro('');
    try {
      const dados = await apiFetch('/destinos?destaque=1');
      setDestinos(dados.destinos || []);
      setEstado('pronto');
    } catch (falha) {
      setErro(falha.message);
      setEstado('erro');
    }
  }

  useEffect(() => {
    carregarDestaques();
  }, []);

  return (
    <>
      {/* Imagem de destaque de Portugal */}
      <section
        className="hero"
        style={{
          backgroundImage:
            "linear-gradient(90deg, rgba(7, 34, 52, 0.82) 0%, rgba(7, 34, 52, 0.35) 62%, rgba(7, 34, 52, 0.15) 100%), url('/imagens/hero.jpg')"
        }}
      >
        <div className="container hero-conteudo">
          <span className="etiqueta-clara">Descobre Portugal</span>
          <h1>
            Portugal,
            <br />
            um país para sentir.
          </h1>
          <p>
            Cidades históricas, monumentos inesquecíveis e paisagens que mudam a cada
            quilómetro. Encontra aqui a inspiração para a tua próxima viagem.
          </p>
          <div className="hero-acoes">
            <Link to="/destinos" className="botao botao-claro">
              Explorar destinos <IconeSeta />
            </Link>
            <Link to="/monumentos" className="botao botao-vidro">
              Ver monumentos
            </Link>
          </div>

          <div className="hero-numeros">
            <div>
              <strong>6</strong>
              <span>destinos</span>
            </div>
            <div>
              <strong>8</strong>
              <span>monumentos</span>
            </div>
            <div>
              <strong>5</strong>
              <span>regiões</span>
            </div>
          </div>
        </div>
      </section>

      {/* Apresentação do objetivo do site */}
      <section className="secao">
        <div className="container apresentacao">
          <div className="apresentacao-texto">
            <span className="etiqueta">O nosso objetivo</span>
            <h2>Um guia para conhecer o país de verdade.</h2>
            <p>
              O <strong>Guia Turístico de Portugal</strong> reúne destinos, monumentos e
              informações úteis num só lugar. A ideia é simples: ajudar quem visita
              Portugal a escolher onde ir, o que ver e por onde começar.
            </p>
            <p>
              Explora as cidades mais conhecidas, pesquisa pelo nome ou filtra por região
              e abre cada destino para descobrir os monumentos que merecem uma paragem.
            </p>
            <Link to="/destinos" className="ligacao-seta">
              Começar a explorar <IconeSeta />
            </Link>
          </div>

          <div className="apresentacao-imagem">
            <img src="/imagens/lisboa.jpg" alt="Vista de Lisboa e do rio Tejo" loading="lazy" />
            <div className="cartao-flutuante">
              <span>Do Tejo ao Douro</span>
              <strong>Um país inteiro para descobrir</strong>
            </div>
          </div>
        </div>
      </section>

      {/* Vantagens / pontos de interesse */}
      <section className="secao secao-bege">
        <div className="container">
          <div className="cabecalho-secao">
            <div>
              <span className="etiqueta">Porque visitar</span>
              <h2>Muito para ver, pouco tempo para decidir.</h2>
            </div>
            <p>
              Portugal é pequeno no mapa e enorme em experiências. Estas são três boas
              razões para começar já a planear.
            </p>
          </div>

          <div className="grelha-vantagens">
            {vantagens.map((vantagem) => (
              <article key={vantagem.numero} className="cartao-vantagem">
                <span>{vantagem.numero}</span>
                <h3>{vantagem.titulo}</h3>
                <p>{vantagem.texto}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Destinos mais populares */}
      <section className="secao">
        <div className="container">
          <div className="cabecalho-secao">
            <div>
              <span className="etiqueta">Inspira-te</span>
              <h2>Destinos mais populares</h2>
            </div>
            <Link to="/destinos" className="ligacao-seta">
              Ver todos os destinos <IconeSeta />
            </Link>
          </div>

          {estado === 'a-carregar' && (
            <div className="grelha-cartoes" aria-label="A carregar destinos">
              {[1, 2, 3].map((item) => (
                <div key={item} className="esqueleto" />
              ))}
            </div>
          )}

          {estado === 'erro' && (
            <Alerta tipo="erro">
              {erro} Confirme se a API está a correr e tente novamente.
              <button type="button" className="botao botao-pequeno botao-contorno" onClick={carregarDestaques}>
                Tentar novamente
              </button>
            </Alerta>
          )}

          {estado === 'pronto' && destinos.length === 0 && (
            <Alerta tipo="info">Ainda não existem destinos em destaque na base de dados.</Alerta>
          )}

          {estado === 'pronto' && destinos.length > 0 && (
            <div className="grelha-cartoes">
              {destinos.map((destino) => (
                <DestinoCard key={destino.id} destino={destino} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Chamada à ação final */}
      <section className="secao">
        <div className="container">
          <div className="faixa-cta">
            <div>
              <span className="etiqueta-clara">Próxima paragem</span>
              <h2>O teu próximo destino começa aqui.</h2>
              <p>Pesquisa, filtra e guarda as melhores ideias para a tua viagem.</p>
            </div>
            <Link to="/destinos" className="botao botao-claro">
              Escolher destino <IconeSeta />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
