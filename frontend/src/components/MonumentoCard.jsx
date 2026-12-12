import { Link } from 'react-router-dom';
import ImagemComFallback from './ImagemComFallback';
import { IconePin } from './Icones';

export default function MonumentoCard({ monumento, mostrarDestino = true }) {
  return (
    <article className="cartao-monumento">
      <div className="cartao-imagem">
        <ImagemComFallback src={monumento.imagem} alt={`Fotografia de ${monumento.nome}`} />
      </div>

      <div className="cartao-corpo">
        <span className="monumento-local">
          <IconePin />
          {monumento.localizacao}
        </span>
        <h3>{monumento.nome}</h3>
        <p>{monumento.descricao}</p>

        {mostrarDestino && monumento.destino_nome && (
          <Link to={`/destinos/${monumento.destino_id}`} className="ligacao-texto">
            Ver destino: {monumento.destino_nome}
          </Link>
        )}
      </div>
    </article>
  );
}
