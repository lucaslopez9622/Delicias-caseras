
import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { firestore } from "../src/firebase";

function Productos() {
  const [productos, setProductos] = useState([]);

  useEffect(() => {
    const fetchProductos = async () => {
      try {
        const productosRef = collection(firestore, "productos");
        const snapshot = await getDocs(productosRef);
        const lista = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        }));
        setProductos(lista);
      } catch (error) {
        console.error("Error al obtener productos:", error);
      }
    };

    fetchProductos();
  }, []);

  return (
    <div>
      <h2>Lista de Productos</h2>
      {productos.length === 0 ? (
        <p>No hay productos cargados.</p>
      ) : (
        productos.map((p) => (
          <div key={p.id}>
            <h3>{p.nombre}</h3>
            <p>
              {p.categoria} - ${p.precioVenta}
            </p>
            {p.imagenURL && (
              <img src={p.imagenURL} alt={p.nombre} width={150} />
            )}
          </div>
        ))
      )}
    </div>
  );
}

export default Productos;
