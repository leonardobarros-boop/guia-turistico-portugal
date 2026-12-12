// Mostra uma imagem e, se o ficheiro não existir, usa um placeholder.
export default function ImagemComFallback({ src, alt, className = '' }) {
  function usarPlaceholder(evento) {
    evento.currentTarget.onerror = null;
    evento.currentTarget.src = '/imagens/placeholder.svg';
  }

  return (
    <img
      src={src || '/imagens/placeholder.svg'}
      alt={alt}
      className={className}
      loading="lazy"
      onError={usarPlaceholder}
    />
  );
}
