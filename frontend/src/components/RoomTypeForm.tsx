import React, { useState, useEffect } from "react";
import { createRoomType, updateRoomType } from "../services/api";
import type {
  Acomodacion,
  RoomType,
  RoomTypeData,
  TipoHabitacion,
} from "../services/api";
import {
  ACOMODACIONES_POR_TIPO,
  TIPO_LABEL,
  TIPOS_HABITACION,
} from "../constants/roomTypes";
import { toast } from "react-toastify";
import { FaBed, FaRegSave, FaUserFriends } from "react-icons/fa";

// Props para el componente RoomTypeForm
interface RoomTypeFormProps {
  hotelId: number; // ID del hotel al que pertenece el tipo de habitación
  roomType?: RoomType; // Datos del tipo de habitación para edición (opcional)
  onSave: () => void; // Función para cerrar el modal y recargar datos
}

// Componente para crear o editar un tipo de habitación mediante un formulario
const RoomTypeForm: React.FC<RoomTypeFormProps> = ({
  hotelId,
  roomType,
  onSave,
}) => {
  const [formData, setFormData] = useState<RoomTypeData>({
    tipo: roomType?.tipo ?? "ESTANDAR",
    acomodacion: roomType?.acomodacion ?? "SENCILLA",
    cantidad: roomType?.cantidad ?? 0,
  });

  // Opciones válidas de acomodación según el tipo de habitación
  const acomodacionesPorTipo = ACOMODACIONES_POR_TIPO;

  // Ajusta la acomodación si cambia el tipo y no es válida
  useEffect(() => {
    if (!acomodacionesPorTipo[formData.tipo].includes(formData.acomodacion)) {
      setFormData((prev) => ({
        ...prev,
        acomodacion: acomodacionesPorTipo[formData.tipo][0],
      }));
    }
  }, [formData.tipo, formData.acomodacion, acomodacionesPorTipo]);

  // Maneja el envío del formulario y la creación/edición del tipo de habitación
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const request = roomType
      ? updateRoomType(hotelId, roomType.id, formData)
      : createRoomType(hotelId, formData);

    request
      .then(() => {
        toast.success(
          roomType
            ? "Tipo de habitación actualizado exitosamente"
            : "Tipo de habitación creado exitosamente"
        );
        onSave();
        if (!roomType)
          setFormData({
            tipo: "ESTANDAR",
            acomodacion: "SENCILLA",
            cantidad: 0,
          });
      })
      .catch((err) => {
        const errors = err.response?.data?.errors;
        if (errors) {
          Object.keys(errors).forEach((key) => {
            errors[key].forEach((message: string) => toast.error(message));
          });
        } else {
          toast.error(
            err.response?.data?.message ||
              "Error al guardar el tipo de habitación"
          );
        }
      });
  };

  return (
    <div className="w-full">
      <form onSubmit={handleSubmit}>
        {/* Encabezado con título dinámico */}
        <div className="mb-7 pr-10">
          <span className="eyebrow">
            <span className="h-px w-5 bg-gold-500" />
            Inventario
          </span>
          <h3 className="mt-2 text-3xl font-semibold text-ink-900">
            {roomType ? "Editar" : "Agregar"} Tipo de Habitación
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-ink-500">
            Defina la categoría, la acomodación y cuántas habitaciones de este
            tipo tendrá el hotel.
          </p>
        </div>

        {/* Campos del formulario */}
        <div className="space-y-5">
          <div>
            <label htmlFor="room-tipo" className="field-label">
              <span className="text-gold-600">
                <FaBed />
              </span>
              <span>Tipo</span>
              <span className="text-gold-600" aria-hidden="true">
                *
              </span>
            </label>
            <div className="relative">
              <FaBed className="field-icon" />
              <select
                id="room-tipo"
                value={formData.tipo}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    tipo: e.target.value as TipoHabitacion,
                  })
                }
                className="field-control cursor-pointer appearance-none pl-11 pr-10"
              >
                {TIPOS_HABITACION.map((tipo) => (
                  <option key={tipo} value={tipo}>
                    {TIPO_LABEL[tipo]}
                  </option>
                ))}
              </select>
              <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs text-gold-600">
                ▾
              </span>
            </div>
          </div>

          <div>
            <label htmlFor="room-acomodacion" className="field-label">
              <span className="text-gold-600">
                <FaUserFriends />
              </span>
              <span>Acomodación</span>
              <span className="text-gold-600" aria-hidden="true">
                *
              </span>
            </label>
            <div className="relative">
              <FaUserFriends className="field-icon" />
              <select
                id="room-acomodacion"
                value={formData.acomodacion}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    acomodacion: e.target.value as Acomodacion,
                  })
                }
                className="field-control cursor-pointer appearance-none pl-11 pr-10"
              >
                {acomodacionesPorTipo[formData.tipo].map((acomodacion) => (
                  <option key={acomodacion} value={acomodacion}>
                    {acomodacion.charAt(0) + acomodacion.slice(1).toLowerCase()}
                  </option>
                ))}
              </select>
              <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs text-gold-600">
                ▾
              </span>
            </div>
            <p className="mt-1.5 text-xs text-ink-400">
              Solo se muestran las acomodaciones válidas para el tipo
              seleccionado.
            </p>
          </div>

          <div>
            <label htmlFor="room-cantidad" className="field-label">
              <span className="text-gold-600">
                <FaBed />
              </span>
              <span>Cantidad</span>
              <span className="text-gold-600" aria-hidden="true">
                *
              </span>
            </label>
            <div className="relative">
              <FaBed className="field-icon" />
              <input
                id="room-cantidad"
                type="number"
                placeholder="Ingrese la cantidad"
                value={formData.cantidad}
                onChange={(e) =>
                  setFormData({ ...formData, cantidad: Number(e.target.value) })
                }
                required
                min="1"
                className="field-control pl-11"
              />
            </div>
          </div>
        </div>

        <div className="mt-6 rounded-xl border border-gold-200 bg-gold-50 px-4 py-3 text-xs leading-relaxed text-gold-700">
          La suma de todas las cantidades no puede superar el número total de
          habitaciones del hotel.
        </div>

        {/* Botón de guardar */}
        <div className="mt-8 border-t border-ink-900/[0.07] pt-6">
          <button type="submit" className="btn-gold w-full">
            <FaRegSave />
            <span>Guardar</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default RoomTypeForm;
