// ============================================================
// pages/Favoritos.jsx
// Lista os destinos e monumentos que o utilizador guardou.
// ============================================================
import { Link } from 'react-router-dom';
import DestinoCard from '../components/DestinoCard';
import MonumentoCard from '../components/MonumentoCard';
import { useAuth } from '../context/AuthContext';
import { useFavoritos } from '../context/FavoritosContext';

export default function Favoritos() {
  const { utilizador } = useAuth();
  const { favoritos, aCarregar } = useFavoritos();

  const total = favoritos.destinos.length + favoritos.monumentos.length;

  return (
    <>
      <section className="pagina-cabecalho">
        <div className="container">
          <span className="etiqueta">A tua coleção</span>
          <h1>Os meus favoritos</h1>
          <p>
            Olá, <strong>{utilizador?.nome}</strong>. Aqui ficam os destinos e monumentos
            que guardaste para visitar mais tarde.
          </p>
        </div>
      </section>

      <section className="secao">
        <div className="container">
          {aCarregar && (
            <div className="grelha-cartoes" aria-label="A carregar favoritos">
              {[1, 2, 3].map((item) => (
                <div key={item} className="esqueleto esqueleto-cartao" />
              ))}
            </div>
          )}

          {!aCarregar && total === 0 && (
            <div className="estado-vazio">
              <h2>Ainda não tens favoritos</h2>
              <p>
                Usa o coração nos cartões dos destinos e dos monumentos para os guardares
                aqui.
              </p>
              <Link to="/destinos" className="botao">
                Explorar destinos
              </Link>
            </div>
          )}

          {!aCarregar && favoritos.destinos.length > 0 && (
            <div className="bloco-favoritos">
              <h2>Destinos</h2>
              <div className="grelha-cartoes">
                {favoritos.destinos.map((destino) => (
                  <DestinoCard key={`destino-${destino.id}`} destino={destino} />
                ))}
              </div>
            </div>
          )}

          {!aCarregar && favoritos.monumentos.length > 0 && (
            <div className="bloco-favoritos">
              <h2>Monumentos</h2>
              <div className="grelha-monumentos">
                {favoritos.monumentos.map((monumento) => (
                  <MonumentoCard key={`monumento-${monumento.id}`} monumento={monumento} />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
