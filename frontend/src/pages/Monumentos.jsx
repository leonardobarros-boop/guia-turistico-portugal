// ============================================================
// pages/Monumentos.jsx
// Lista de monumentos com pesquisa por nome, localização ou destino.
// ============================================================
import { useEffect, useState } from 'react';
import Alerta from '../components/Alerta';
import MonumentoCard from '../components/MonumentoCard';
import { IconePesquisa } from '../components/Icones';
import { apiFetch } from '../services/api';

export default function Monumentos() {
  const [monumentos, setMonumentos] = useState([]);
  const [pesquisa, setPesquisa] = useState('');
  const [estado, setEstado] = useState('a-carregar');
  const [erro, setErro] = useState('');
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    let pedidoAtivo = true;

    const temporizador = setTimeout(async () => {
      setEstado('a-carregar');
      setErro('');

      const parametros = new URLSearchParams();
      if (pesquisa.trim()) parametros.set('pesquisa', pesquisa.trim());
      const consulta = parametros.toString();

      try {
        const dados = await apiFetch(`/monumentos${consulta ? `?${consulta}` : ''}`);
        if (pedidoAtivo) {
          setMonumentos(dados.monumentos || []);
          setEstado('pronto');
        }
      } catch (falha) {
        if (pedidoAtivo) {
          setErro(falha.message);
          setEstado('erro');
        }
      }
    }, 300);

    return () => {
      pedidoAtivo = false;
      clearTimeout(temporizador);
    };
  }, [pesquisa, tentativa]);

  return (
    <>
      <section className="pagina-cabecalho pagina-cabecalho-monumentos">
        <div className="container">
          <span className="etiqueta">Monumentos</span>
          <h1>História que se visita a pé.</h1>
          <p>
            Torres, mosteiros, palácios e pontes que contam séculos de história.
            Pesquisa pelo nome, pela localização ou pelo destino.
          </p>
        </div>
      </section>

      <section className="secao secao-compacta">
        <div className="container">
          <div className="barra-filtros barra-filtros-simples">
            <label className="campo-pesquisa">
              <IconePesquisa />
              <input
                type="search"
                value={pesquisa}
                onChange={(evento) => setPesquisa(evento.target.value)}
                placeholder="Pesquisar monumentos, cidades ou destinos..."
                aria-label="Pesquisar monumentos"
              />
            </label>
            {pesquisa && (
              <button type="button" className="botao botao-contorno" onClick={() => setPesquisa('')}>
                Limpar
              </button>
            )}
          </div>

          <div className="resultados-info" aria-live="polite">
            {estado === 'pronto' && (
              <span>
                {monumentos.length}{' '}
                {monumentos.length === 1 ? 'monumento encontrado' : 'monumentos encontrados'}
                {pesquisa.trim() ? ` para “${pesquisa.trim()}”` : ''}
              </span>
            )}
          </div>

          {estado === 'a-carregar' && (
            <div className="grelha-monumentos" aria-label="A carregar monumentos">
              {[1, 2, 3, 4].map((item) => (
                <div key={item} className="esqueleto" />
              ))}
            </div>
          )}

          {estado === 'erro' && (
            <Alerta tipo="erro">
              {erro}
              <button
                type="button"
                className="botao botao-pequeno botao-contorno"
                onClick={() => setTentativa((valor) => valor + 1)}
              >
                Tentar novamente
              </button>
            </Alerta>
          )}

          {estado === 'pronto' && monumentos.length === 0 && (
            <div className="estado-vazio">
              <h2>Sem monumentos para mostrar</h2>
              <p>Experimenta outra pesquisa ou limpa o campo de texto.</p>
              <button type="button" className="botao" onClick={() => setPesquisa('')}>
                Ver todos os monumentos
              </button>
            </div>
          )}

          {estado === 'pronto' && monumentos.length > 0 && (
            <div className="grelha-monumentos">
              {monumentos.map((monumento) => (
                <MonumentoCard key={monumento.id} monumento={monumento} />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
