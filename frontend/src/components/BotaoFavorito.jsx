// ============================================================
// components/BotaoFavorito.jsx
// Botão de coração para guardar/remover um destino ou monumento
// dos favoritos. Só aparece a utilizadores com sessão iniciada.
// ============================================================
import { useAuth } from '../context/AuthContext';
import { useFavoritos } from '../context/FavoritosContext';
import { IconeCoracao } from './Icones';

export default function BotaoFavorito({ tipo, id, comTexto = false, className = '' }) {
  const { autenticado } = useAuth();
  const { eFavorito, alternar, emCurso } = useFavoritos();

  if (!autenticado) return null;

  const ativo = eFavorito(tipo, id);
  const ocupado = emCurso === `${tipo}-${id}`;
  const etiqueta = ativo ? 'Remover dos favoritos' : 'Adicionar aos favoritos';

  const classes = [
    comTexto ? 'botao-favorito-texto' : 'botao-favorito',
    ativo ? 'favorito-ativo' : '',
    className
  ].filter(Boolean).join(' ');

  return (
    <button
      type="button"
      className={classes}
      onClick={(evento) => {
        evento.preventDefault();
        evento.stopPropagation();
        alternar(tipo, id);
      }}
      aria-pressed={ativo}
      aria-label={etiqueta}
      title={etiqueta}
      disabled={ocupado}
    >
      <IconeCoracao preenchido={ativo} />
      {comTexto && <span>{ativo ? 'Remover dos favoritos' : 'Guardar nos favoritos'}</span>}
    </button>
  );
}
