import React from "react";
import { FaExclamationTriangle, FaRegQuestionCircle } from "react-icons/fa";

// Props para el componente Alert
interface AlertProps {
  isOpen: boolean; // Controla la visibilidad de la alerta
  onClose: () => void; // Función para cerrar la alerta
  message: string; // Mensaje a mostrar
  onConfirm?: () => void; // Función opcional para confirmar una acción
  isConfirmation?: boolean; // Indica si es una confirmación (true) o un error (false)
}

// Componente reusable para mostrar alertas o confirmaciones en un modal
const Alert: React.FC<AlertProps> = ({
  isOpen,
  onClose,
  message,
  onConfirm,
  isConfirmation = false,
}) => {
  if (!isOpen) return null; // No renderiza nada si no está abierto

  return (
    <div
      className="modal-overlay"
      role="alertdialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-content modal-sm text-center">
        {/* Botón de cerrar en la esquina superior derecha */}
        <button
          type="button"
          onClick={onClose}
          className="modal-close"
          aria-label="Cerrar"
        >
          ×
        </button>

        <div
          className={`mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full ring-8 ${
            isConfirmation
              ? "bg-gold-100 text-gold-700 ring-gold-50"
              : "bg-red-50 text-red-600 ring-red-50/70"
          }`}
        >
          {isConfirmation ? (
            <FaRegQuestionCircle className="text-2xl" />
          ) : (
            <FaExclamationTriangle className="text-2xl" />
          )}
        </div>

        {/* Título dinámico según el tipo de alerta */}
        <h2
          className={`mb-2 text-2xl font-semibold ${
            isConfirmation ? "text-ink-900" : "text-red-600"
          }`}
        >
          {isConfirmation ? "Confirmación" : "Error"}
        </h2>
        <p className="mb-6 text-sm leading-relaxed text-ink-600">{message}</p>

        <div className="flex flex-col-reverse gap-3 sm:flex-row">
          {isConfirmation ? (
            <>
              {/* Botones para confirmación */}
              <button type="button" onClick={onClose} className="btn-outline flex-1">
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  if (onConfirm) onConfirm();
                  onClose();
                }}
                className="btn-dark flex-1"
              >
                Confirmar
              </button>
            </>
          ) : (
            /* Botón único para errores */
            <button type="button" onClick={onClose} className="btn-danger w-full">
              Cerrar
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default Alert;
