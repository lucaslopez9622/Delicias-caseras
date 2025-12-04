import { useEffect, useState } from "react";
import { firestore } from "../firebase";
import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
} from "firebase/firestore";

import "../styles/productos.css";

function Productos() {
  const [productos, setProductos] = useState([]);
  const [nuevoProducto, setNuevoProducto] = useState({
    nombre: "",
    categoria: "",
    precio: "",
    vencimiento: "",
  });
  const [editando, setEditando] = useState(null);

  const categorias = [
    "Todas",
    "Panes",
    "Bizcochuelos",
    "Tortas",
    "Budines",
    "Facturas",
    "Masas Finas",
    "Especiales",
  ];

  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState("todas");
  const [ordenAsc, setOrdenAsc] = useState(true);

  const fetchProductos = async () => {
    const querySnap = await getDocs(collection(firestore, "productos"));
    const docs = querySnap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    setProductos(docs);
  };

  useEffect(() => {
    fetchProductos();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setNuevoProducto({ ...nuevoProducto, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editando) {
        const productoRef = doc(firestore, "productos", editando);
        await updateDoc(productoRef, {
          nombre: nuevoProducto.nombre,
          categoria: nuevoProducto.categoria,
          precio: parseFloat(nuevoProducto.precio),
          vencimiento: nuevoProducto.vencimiento,
        });
        setEditando(null);
      } else {
        await addDoc(collection(firestore, "productos"), {
          nombre: nuevoProducto.nombre,
          categoria: nuevoProducto.categoria,
          precio: parseFloat(nuevoProducto.precio),
          vencimiento: nuevoProducto.vencimiento,
        });
      }

      setNuevoProducto({
        nombre: "",
        categoria: "",
        precio: "",
        vencimiento: "",
      });

      fetchProductos();
    } catch (error) {
      console.error("Error al guardar producto:", error);
    }
  };

  const handleEdit = (producto) => {
    setNuevoProducto({
      nombre: producto.nombre,
      categoria: producto.categoria,
      precio: producto.precio,
      vencimiento: producto.vencimiento,
    });
    setEditando(producto.id);
  };

  const handleDelete = async (id) => {
    await deleteDoc(doc(firestore, "productos", id));
    fetchProductos();
  };

  let productosFiltrados =
    categoriaSeleccionada.toLowerCase() === "todas"
      ? productos
      : productos.filter(
          (prod) =>
            prod.categoria.toLowerCase() ===
            categoriaSeleccionada.toLowerCase()
        );

  productosFiltrados = [...productosFiltrados].sort((a, b) => {
    const fechaA = new Date(a.vencimiento);
    const fechaB = new Date(b.vencimiento);

    return ordenAsc
      ? fechaB - fechaA 
      : fechaA - fechaB; 
  });

  return (
    <div className="productos-container">
      <h2>Gestión de Productos</h2>

      <form onSubmit={handleSubmit} className="form-producto">
        <input
          type="text"
          name="nombre"
          placeholder="Nombre"
          value={nuevoProducto.nombre}
          onChange={handleChange}
          required
        />
        <select
          className="selec-categoria"
          name="categoria"
          value={nuevoProducto.categoria}
          onChange={handleChange}
          required
        >
          <option value="">Categoria</option>
          {categorias.map((cat, index) => (
            <option key={index} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <input
          type="number"
          name="precio"
          placeholder="Precio"
          value={nuevoProducto.precio}
          onChange={handleChange}
          required
        />

        <p>Vencimiento:</p>
        <input
          type="date"
          name="vencimiento"
          value={nuevoProducto.vencimiento}
          onChange={handleChange}
          required
        />

        <button className="btn-agregar" type="submit">
          {editando ? "Actualizar" : "Agregar"}
        </button>

        <div className="filtro-categorias">
          <label>Filtrar por categoría: </label>

          <select
            value={categoriaSeleccionada}
            onChange={(e) => setCategoriaSeleccionada(e.target.value)}
          >
            {categorias.map((cat, index) => (
              <option key={index} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <button
            type="button"
            className="btn-ordenar"
            onClick={() => setOrdenAsc(!ordenAsc)}
          >
            {ordenAsc
              ? "Vencimiento mas cercano"
              : "Vencimiento mas lejano"}
          </button>
        </div>
      </form>

      <div className="lista-productos">
        {productosFiltrados.map((p) => (
          <div key={p.id} className="card-producto">
            <h3>{p.nombre}</h3>
            <p>Categoría: {p.categoria}</p>
            <p>Precio: ${p.precio}</p>
            <p>Vencimiento: {p.vencimiento}</p>

            <div className="acciones">
              <button onClick={() => handleEdit(p)}>Editar</button>
              <button onClick={() => handleDelete(p.id)}>Eliminar</button>
            </div>
          </div>
        ))}

        {productosFiltrados.length === 0 && (
          <p className="sin-productos">No hay productos en esta categoría.</p>
        )}
      </div>
    </div>
  );
}

export default Productos;