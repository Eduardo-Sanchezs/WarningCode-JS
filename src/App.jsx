import { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

// Importamos tus componentes
import IDE from "./IDE";
import CompilerLoader from "./Loader"; // Asegúrate de haber guardado el código anterior en este archivo

function App() {
  // Estado para controlar si mostramos la animación o la app
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulamos un tiempo de carga de 3.5 segundos para que la animación se luzca
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 12000);

    // Limpiamos el timer si el componente se desmonta
    return () => clearTimeout(timer);
  }, []);

  // Si está cargando, mostramos SOLO la animación (cubriendo todo)
  if (isLoading) {
    return <CompilerLoader />;
  }

  // Una vez termina la carga, mostramos el Router con tu IDE
  return (
    <Router>
      <Routes>
        <Route path="/" element={<IDE />} />
      </Routes>
    </Router>
  );
}

export default App;
