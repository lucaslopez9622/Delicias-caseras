import "../styles/home.css";
import Productos from "./Productos";
import { firestore } from "../firebase";
import { useEffect, useState } from "react";
import {collection, getDocs, query, where, Timestamp} from "firebase/firestore";
import Banner from "../components/Banner";
import Card from "../components/Card";

 function Home() {

  const [totalProductos, setTotalProductos] = useState(0);
  const [ventasDia, setVentasDia] = useState(0);
  const [productosVencer, setProductosVencer] = useState(0);
  const [ventasProgramadas, setVentasProgramadas] = useState(0);

  useEffect(() => {
    const fetchProductos = async () => {
      const productosSnap = await getDocs(collection(firestore, "productos"));
      setTotalProductos(productosSnap.size);
    };
    const fetchVentasDia = async () => {
      const hoy = new Date();
      hoy.setHours(0,0,0,0);
      const mañana = new Date(hoy);
      mañana.setDate(hoy.getDate()+1);
      const ventasQuery = query(
        collection(firestore, "ventas"),
        where("fecha", ">=", Timestamp.fromDate(hoy)),
        where("fecha", "<", Timestamp.fromDate(mañana))
      );
      const ventasSnap = await getDocs(ventasQuery);
      setVentasDia(ventasSnap.size);
    };

    const fetchVentasProgramadas = async () => {
      const hoy = new Date().toISOString().split("T")[0];;

      const ventasProgQuery = query(
        collection(firestore, "ventas"),
        where("fechaProgramada", ">=", hoy)
      );
         const ventasProgSnap = await getDocs(ventasProgQuery);
         setVentasProgramadas(ventasProgSnap.size);
    }
    const fetchProductosVencer = async () => {
      const hoy = new Date();
      const limite = new Date(hoy);
      limite.setDate(hoy.getDate() + 7);

    const productosQuery = query(
      collection(firestore, "productos"),
        where("vencimiento", ">=", hoy.toISOString().split("T")[0]),
        where("vencimiento", "<=", limite.toISOString().split("T")[0])
    );

    const productosSnap = await getDocs(productosQuery);
    setProductosVencer(productosSnap.size);
    };
    fetchProductos();
    fetchVentasDia();
    fetchProductosVencer();
    fetchVentasProgramadas();

  }, []);
  
  return (
    <div className="home-container">
      <Banner />
      <div className="card-container">
        <Card className="card-producto" numero={totalProductos} texto={"Total De Productos"} />
        <Card className="card-producto" numero={ventasDia} texto={"Ventas Al Dia"} />
        <Card className="card-producto" numero={productosVencer} texto={"Productos A Vencer"} />
        <Card className="card-producto" numero={ventasProgramadas} texto={"Ventas Programadas"} />
      </div>
    </div>
  );
}

export default Home;