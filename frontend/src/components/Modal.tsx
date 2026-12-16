import React from "react";

// Props para el componente Modal
interface ModalProps {
  isOpen: boolean; // Controla la visibilidad del modal
  onClose: () => void; // Función para cerrar el modal
  children: React.ReactNode; // Contenido interno del modal
}

// Componente reusable para mostrar contenido en un modal centrado
const Modal: React.FC<ModalProps> = ({ isOpen, onClose, children }) => {
  if (!isOpen) return null; // No renderiza nada si no está abierto

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-content">
        {/* Botón de cerrar en la esquina superior derecha */}
        <button
          type="button"
          onClick={onClose}
          className="modal-close"
          aria-label="Cerrar"
        >
          ×
        </button>
        {children}
      </div>
    </div>
  );
};

export default Modal;
