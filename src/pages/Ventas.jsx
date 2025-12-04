import { useEffect, useState } from "react";
import {
  collection,
  getDocs,
  addDoc,
  doc,
  getDoc,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";
import { firestore } from "../firebase";
import "../styles/ventas.css";

export default function Ventas() {
  const [ventas, setVentas] = useState([]);
  const [productos, setProductos] = useState([]);

  const [filtroFecha, setFiltroFecha] = useState("");
  const [filtroProducto, setFiltroProducto] = useState("");
  const [filtroProgramadas, setFiltroProgramadas] = useState("");

  const [mostrarModal, setMostrarModal] = useState(false);
  const [productoSeleccionado, setProductoSeleccionado] = useState("");
  const [cantidad, setCantidad] = useState(1);
  const [fechaProgramada, setFechaProgramada] = useState("");
  const [cliente, setCliente] = useState("");
  const [telefono, setTelefono] = useState("");
  const [ventaEntregada, setVentaEntregada] = useState("No");
  const [Editar, setEditar] = useState(false);
  const [VentaEditar, setVentaEditar] = useState(null);
  const resetFormulario = () => {
    setProductoSeleccionado("");
    setCantidad(1);
    setFechaProgramada("");
    setCliente("");
    setTelefono("");
    setVentaEntregada("no");
    setEditar(false);
    setVentaEditar(null);
  };
  const eliminarTodasLasVentas = async () => {
    if (
      !window.confirm(
        "¿Seguro que queres eliminar TODAS las ventas? Esta accion no se puede deshacer."
      )
    ) {
      return;
    }
    try {
      for (const venta of ventas) {
        const ventaRef = doc(firestore, "ventas", venta.id);
        await deleteDoc(ventaRef);
      }
      obtenerVentas();
      obtenerProductos();

      alert("Todas las ventas fueron eliminadas correctamente.");
    } catch (error) {
      console.log("Error eliminando todas las ventas:", error);
    }
  };
  const actualizarEstadoEntrega = async (ventaId, nuevoEstado) => {
    try {
      const ventaRef = doc(firestore, "ventas", ventaId);
      await updateDoc(ventaRef, { VentaEntregada: nuevoEstado });
      obtenerVentas();
    } catch (error) {
      console.log("Error al actualizar estado de entrega:", error);
    }
  };

  useEffect(() => {
    obtenerVentas();
    obtenerProductos();
  }, []);

  const obtenerVentas = async () => {
    try {
      const ventasRef = collection(firestore, "ventas");
      const snapshot = await getDocs(ventasRef);

      const lista = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      setVentas(lista);
    } catch (error) {
      console.log("Error al obtener ventas:", error);
    }
  };

  const obtenerProductos = async () => {
    try {
      const productosRef = collection(firestore, "productos");
      const snapshot = await getDocs(productosRef);

      const lista = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      setProductos(lista);
    } catch (error) {
      console.log("Error al obtener productos:", error);
    }
  };

  const registrarVenta = async () => {
    if (!productoSeleccionado) {
      alert("Selecciona un producto");
      return;
    }

    const productoRef = doc(firestore, "productos", productoSeleccionado);
    const productoSnap = await getDoc(productoRef);

    if (!productoSnap.exists()) {
      alert("Producto no encontrado");
      return;
    }

    const producto = productoSnap.data();

    if (cantidad > producto.stock) {
      alert(`Stock insuficiente. Solo hay ${producto.stock} disponibles.`);
      return;
    }

    const nuevaVenta = {
      fecha: new Date(),
      producto: producto.nombre,
      cantidad: Number(cantidad),
      precioUnitario: producto.precio,
      total: producto.precio * cantidad,
      fechaProgramada: fechaProgramada || null,
      cliente: cliente ? cliente : "",
      telefono: telefono ? telefono : "",
      VentaEntregada: ventaEntregada.toLowerCase(),
      idProducto: productoSeleccionado,
    };

    await addDoc(collection(firestore, "ventas"), nuevaVenta);

    await updateDoc(productoRef, {
      stock: producto.stock - cantidad,
    });

    setFechaProgramada("");
    setCliente("");
    setTelefono("");
    setVentaEntregada("");
    obtenerVentas();
    obtenerProductos();
    setMostrarModal(false);
    setProductoSeleccionado("");
    setCantidad(1);
  };

  const guardarEdicion = async () => {
    if (!VentaEditar) return;

    try {
      const ventaRef = doc(firestore, "ventas", VentaEditar.id);

      await updateDoc(ventaRef, {
        producto: productoActual?.nombre || VentaEditar.producto,
        cantidad: Number(cantidad),
        precioUnitario: productoActual?.precio || VentaEditar.precioUnitario,
        total:
          (productoActual?.precio || VentaEditar.precioUnitario) * cantidad,
        fechaProgramada: fechaProgramada || null,
        cliente: cliente,
        telefono: telefono,
        VentaEntregada: ventaEntregada.toLowerCase(),
        idProducto: productoSeleccionado,
      });

      setEditar(false);
      setVentaEditar(null);
      resetFormulario();
      setMostrarModal(false);

      obtenerVentas();
      obtenerProductos();
    } catch (error) {
      console.log("Error al editar venta:", error);
    }
  };
  const eliminarVenta = async (venta) => {
    try {
      const ventaRef = doc(firestore, "ventas", venta.id);
      await deleteDoc(ventaRef);

      if (venta.idProducto) {
        const productoRef = doc(firestore, "productos", venta.idProducto);
        const productoSnap = await getDoc(productoRef);

        if (productoSnap.exists()) {
          const producto = productoSnap.data();

          await updateDoc(productoRef, {
            stock: producto.stock + venta.cantidad,
          });
        }
      }

      obtenerVentas();
      obtenerProductos();
    } catch (error) {
      console.log("Error al eliminar venta:", error);
    }
  };

  const abrirModalEdicion = (venta) => {
    setVentaEditar(venta);
    setProductoSeleccionado(venta.idProducto);
    setCantidad(venta.cantidad);
    setFechaProgramada(venta.fechaProgramada || "");
    setCliente(venta.cliente);
    setTelefono(venta.telefono);
    setVentaEntregada(venta.VentaEntregada);
    setEditar(true);
    setMostrarModal(true);
  };
  const filtrarVentas = () => {
    return ventas
      .filter((venta) => {
        const fechaString = venta.fecha?.toDate
          ? venta.fecha.toDate().toISOString().slice(0, 10)
          : "";

        const coincideFecha = filtroFecha
          ? fechaString.includes(filtroFecha)
          : true;

        const coincideProducto = filtroProducto
          ? venta.idProducto === filtroProducto
          : true;

        const coincideProgramada =
          filtroProgramadas === "programadas"
            ? venta.fechaProgramada
            : filtroProgramadas === "normales"
            ? !venta.fechaProgramada
            : filtroProgramadas === "entregadas"
            ? venta.VentaEntregada?.toLowerCase() === "si"
            : true;

        return coincideFecha && coincideProducto && coincideProgramada;
      })
      .sort((a, b) => {
        const aEntregada = a.VentaEntregada?.toLowerCase() === "si" ? 1 : 0;
        const bEntregada = b.VentaEntregada?.toLowerCase() === "si" ? 1 : 0;
        return aEntregada - bEntregada;
      });
  };

  const productoActual = productos.find((p) => p.id === productoSeleccionado);

  return (
    <div className="pagina-container">
      <h1>Gestión de Ventas</h1>
      <p>Delicias Caseras - Registro y Control de las ventas</p>

      <div className="filtro-container">
        <div className="filtros-centro">
          <button
            className="btn-registrar"
            onClick={() => setMostrarModal(true)}
          >
            + Registrar Venta
          </button>

          <input
            type="date"
            className="fil-fecha"
            value={filtroFecha}
            onChange={(e) => setFiltroFecha(e.target.value)}
          />

          <select
            className="fil-producto"
            value={filtroProducto}
            onChange={(e) => setFiltroProducto(e.target.value)}
          >
            <option value="">Todos</option>
            {productos.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nombre}
              </option>
            ))}
          </select>

          <select
            className="fil-programadas"
            value={filtroProgramadas}
            onChange={(e) => setFiltroProgramadas(e.target.value)}
          >
            <option value="">Todas</option>
            <option value="programadas">Programadas</option>
            <option value="normales">No programadas</option>
            <option value="entregadas">Entregadas</option>
          </select>
        </div>

      </div>

      <table className="tabla-container">
        <thead>
          <tr style={{ background: "#f5f5f5" }}>
            <th className="tabla-lista">FECHA</th>
            <th className="tabla-lista">PRODUCTO</th>
            <th className="tabla-lista">CANTIDAD</th>
            <th className="tabla-lista">PRECIO</th>
            <th className="tabla-lista">TOTAL</th>
            <th className="tabla-lista">PROGRAMADA</th>
            <th className="tabla-lista">CLIENTE</th>
            <th className="tabla-lista">TELEFONO</th>
            <th className="tabla-lista">ENTREGADA</th>
            <th className="tabla-lista"></th>
            <th className="tabla-lista">
        <button className="btn-eliminar-todo" onClick={eliminarTodasLasVentas}>
          Eliminar Ventas
        </button></th>
          </tr>
        </thead>

        <tbody>
          {filtrarVentas().map((venta) => (
            <tr
              key={venta.id}
              className={`tr-container ${
                venta.fechaProgramada ? "venta-programada" : ""
              }
                                      ${
                                        venta.VentaEntregada === "si"
                                          ? "fila-entregada"
                                          : ""
                                      }
              `}
            >
              <td>
                {venta.fecha?.toDate
                  ? venta.fecha.toDate().toLocaleDateString()
                  : venta.fecha}
              </td>
              <td>{venta.producto}</td>
              <td className="td-cantidad">{venta.cantidad}</td>
              <td className="td-unitario">${venta.precioUnitario}</td>
              <td className="td-total-venta">${venta.total}</td>

              <td className="td-programado">
                {venta.fechaProgramada ? <b>{venta.fechaProgramada}</b> : "-"}
              </td>
              <td className="td-programado">
                {venta.cliente ? <b>{venta.cliente}</b> : "-"}
              </td>
              <td className="td-programado">
                {venta.telefono ? <b>{venta.telefono}</b> : "-"}
              </td>

              <td className="col-entregada">
                <select
                  className="btn-entrega"
                  value={venta.VentaEntregada}
                  onChange={(e) =>
                    actualizarEstadoEntrega(venta.id, e.target.value)
                  }
                >
                  <option value="no">No</option>
                  <option value="si">Sí</option>
                </select>
              </td>

              <td>
                <button
                  className="btn-eliminar"
                  onClick={() => eliminarVenta(venta)}
                >
                  Eliminar
                </button>
              </td>

              <td>
                <button
                  className="btn-editar"
                  onClick={() => abrirModalEdicion(venta)}
                >
                  Editar
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {mostrarModal && (
        <div className="modal">
          <div className="modal-content">
            <h2>Registrar Venta</h2>

            <div className="input-wrapper">
              <label>Producto</label>
              <select
                value={productoSeleccionado}
                onChange={(e) => setProductoSeleccionado(e.target.value)}
                className="input-select"
              >
                <option value="">Seleccionar producto</option>
                {productos.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nombre} — ${p.precio}
                  </option>
                ))}
              </select>
            </div>

            <div className="input-wrapper">
              <label>Cantidad</label>
              <input
                type="number"
                min="1"
                max={productoActual ? productoActual.stock : 1}
                value={cantidad}
                onChange={(e) => setCantidad(Number(e.target.value))}
                disabled={!productoActual || productoActual.stock <= 0}
                className="input-number"
              />
            </div>

            <div className="input-wrapper">
              <label>Fecha Programada</label>
              <input
                type="date"
                value={fechaProgramada}
                onChange={(e) => setFechaProgramada(e.target.value)}
                className="input-date"
              />
            </div>

            <div className="input-wrapper">
              <label>Cliente</label>
              <input
                type="text"
                placeholder="Ingrese el nombre"
                value={cliente}
                onChange={(e) => setCliente(e.target.value)}
                className="input-date"
              />
            </div>

            <div className="input-wrapper">
              <label>Teléfono</label>
              <input
                type="text"
                placeholder="Ingrese el teléfono"
                value={telefono}
                onChange={(e) => setTelefono(e.target.value)}
                className="input-date"
              />
            </div>

            <div className="modal-buttons">
              <button
                className="btn-guardar"
                onClick={Editar ? guardarEdicion : registrarVenta}
              >
                {Editar ? "Guardar Cambios" : "Registrar Venta"}
              </button>

              <button
                className="btn-cancelar"
                onClick={() => {
                  resetFormulario();
                  setMostrarModal(false);
                }}
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
