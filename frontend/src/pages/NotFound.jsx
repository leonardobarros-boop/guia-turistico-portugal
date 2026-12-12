import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <section className="secao">
      <div className="container estado-vazio">
        <span className="etiqueta">Erro 404</span>
        <h1>Página não encontrada</h1>
        <p>O endereço que escreveste não existe ou a página foi movida.</p>
        <Link to="/" className="botao">
          Voltar ao início
        </Link>
      </div>
    </section>
  );
}
