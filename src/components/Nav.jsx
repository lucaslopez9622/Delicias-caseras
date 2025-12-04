import { Link } from "react-router-dom";

import "../styles/nav.css";

function Navbar() {
  return (
    <nav className="navbar">
      <div className="navbar-logo">
        <img className="img-logo" src="/logo3.png" alt="logo"></img>
        <h2>Delicias Caseras</h2>
      </div>

      <ul className="navbar-links">
        <li>
          <Link to="/">Home</Link>
        </li>
        <li>
          <Link to="/productos">Productos</Link>
        </li>
        <li>
          <Link to="/ventas">Ventas</Link>
        </li>
      </ul>
    </nav>
  );
}

export default Navbar;
