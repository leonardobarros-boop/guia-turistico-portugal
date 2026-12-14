import { Link } from 'react-router-dom';
import BotaoFavorito from './BotaoFavorito';
import ImagemComFallback from './ImagemComFallback';
import { IconePin, IconeSeta } from './Icones';

export default function DestinoCard({ destino }) {
  return (
    <article className="cartao-destino">
      <div className="cartao-imagem">
        <ImagemComFallback src={destino.imagem} alt={`Vista de ${destino.nome}`} />
        <span className="etiqueta-regiao">
          <IconePin />
          {destino.regiao}
        </span>
        {Boolean(destino.destaque) && <span className="etiqueta-destaque">Em destaque</span>}
        <BotaoFavorito tipo="destino" id={destino.id} />
      </div>

      <div className="cartao-corpo">
        <h3>{destino.nome}</h3>
        <p>{destino.descricao}</p>
        <Link to={`/destinos/${destino.id}`} className="ligacao-seta">
          Saber mais
          <IconeSeta />
        </Link>
      </div>
    </article>
  );
}
