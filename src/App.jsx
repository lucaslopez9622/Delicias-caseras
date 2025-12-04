import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Home from "./pages/Home";
import Navbar from "./components/Nav";
import Productos from "./pages/Productos";
import Ventas from "./pages/Ventas";

function App() {
  return (
    <BrowserRouter>
      <Navbar/>
      <Routes>
        <Route 
          path="/" element={<Home/>} />
          <Route path="/productos" element={<Productos />} />
          <Route path="/ventas" element={<Ventas />} />
      </Routes>
    
    </BrowserRouter>
  );
}

export default App;