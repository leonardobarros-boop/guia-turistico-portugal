import { Link } from 'react-router-dom';
import logo from '../assets/logo.svg';
import { IconeMail, IconePin, IconeTelefone } from './Icones';

export default function Footer() {
  const ano = new Date().getFullYear();

  return (
    <footer className="rodape">
      <div className="container rodape-interior">
        <div className="rodape-marca">
          <Link to="/" className="marca marca-rodape">
            <img src={logo} alt="" className="marca-logo" />
            <span className="marca-texto">
              <strong>Guia</strong>
              <span>Turístico de Portugal</span>
            </span>
          </Link>
          <p>
            Um guia simples para descobrir cidades, monumentos e paisagens
            de norte a sul de Portugal.
          </p>
        </div>

        <div className="rodape-coluna">
          <h3>Explorar</h3>
          <Link to="/destinos">Destinos</Link>
          <Link to="/monumentos">Monumentos</Link>
          <Link to="/contactos">Contactos</Link>
        </div>

        <div className="rodape-coluna">
          <h3>Contactos</h3>
          <p><IconeMail /> geral@guiaturistico.pt</p>
          <p><IconeTelefone /> +351 210 000 000</p>
          <p><IconePin /> Lisboa, Portugal</p>
        </div>
      </div>

      <div className="container rodape-fim">
        <span>© {ano} Guia Turístico de Portugal. Projeto académico.</span>
        <span>React + Express + MySQL</span>
      </div>
    </footer>
  );
}
