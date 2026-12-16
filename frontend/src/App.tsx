import React from "react";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import Hotels from "./pages/Hotels";
import HotelDetail from "./pages/HotelDetail";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// Componente principal que configura el enrutamiento y las notificaciones globales
const App: React.FC = () => {
  return (
    <>
      {/* Configura el enrutamiento con react-router-dom */}
      <Router>
        <Routes>
          {/* Ruta raíz que muestra la lista de hoteles */}
          <Route path="/" element={<Hotels />} />
          {/* Ruta dinámica para detalles de un hotel específico */}
          <Route path="/hoteles/:id" element={<HotelDetail />} />
        </Routes>
      </Router>
      {/* Contenedor de notificaciones de react-toastify, ubicado en la esquina inferior derecha */}
      <ToastContainer
        position="bottom-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
        limit={4}
      />
    </>
  );
};

export default App;
