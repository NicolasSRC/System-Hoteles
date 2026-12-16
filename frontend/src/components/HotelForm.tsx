import React, { useState, useEffect } from "react";
import { createHotel, updateHotel } from "../services/api";
import type { Hotel } from "../services/api";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  FaBed,
  FaCity,
  FaHotel,
  FaIdCard,
  FaMapMarkerAlt,
  FaRegSave,
} from "react-icons/fa";

// Props para el componente HotelForm
interface HotelFormProps {
  hotel?: Hotel; // Hotel opcional para edición
  onSave?: () => void; // Función opcional para cerrar el modal y recargar datos
}

// Componente para crear o editar un hotel mediante un formulario
const HotelForm: React.FC<HotelFormProps> = ({ hotel, onSave }) => {
  const [formData, setFormData] = useState({
    nombre: "",
    direccion: "",
    ciudad: "",
    nit: "",
    numero_habitaciones: 0,
  });
  const navigate = useNavigate();

  // Carga los datos del hotel en el formulario si se proporciona un hotel para editar
  useEffect(() => {
    if (hotel) {
      setFormData({
        nombre: hotel.nombre,
        direccion: hotel.direccion,
        ciudad: hotel.ciudad,
        nit: hotel.nit,
        numero_habitaciones: hotel.numero_habitaciones,
      });
    }
  }, [hotel]);

  // Maneja los cambios en los campos del formulario
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "numero_habitaciones" ? Number(value) : value,
    }));
  };

  // Maneja el envío del formulario, creando o actualizando según corresponda
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const request = hotel
      ? updateHotel(hotel.id, formData)
      : createHotel(formData);

    request
      .then(() => {
        toast.success(
          hotel ? "Hotel actualizado exitosamente" : "Hotel creado exitosamente"
        );
        if (onSave) {
          onSave();
        } else {
          navigate("/");
        }
      })
      .catch((err) => {
        const errors = err.response?.data?.errors;
        if (errors) {
          Object.keys(errors).forEach((key) => {
            errors[key].forEach((message: string) => toast.error(message));
          });
        } else {
          toast.error(
            err.response?.data?.message || "Error al guardar el hotel"
          );
        }
      });
  };

  const fieldLabel = (
    text: string,
    icon: React.ReactNode,
    htmlFor: string
  ) => (
    <label htmlFor={htmlFor} className="field-label">
      <span className="text-gold-600">{icon}</span>
      <span>{text}</span>
      <span className="text-gold-600" aria-hidden="true">
        *
      </span>
    </label>
  );

  return (
    <div className="w-full">
      <form onSubmit={handleSubmit} noValidate={false}>
        {/* Encabezado con título dinámico */}
        <div className="mb-7 pr-10">
          <span className="eyebrow">
            <span className="h-px w-5 bg-gold-500" />
            Ficha del hotel
          </span>
          <h2 className="mt-2 text-3xl font-semibold text-ink-900">
            {hotel ? "Editar Hotel" : "Agregar Hotel"}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-500">
            {hotel
              ? "Actualice la información general de la propiedad."
              : "Complete los datos básicos para registrar una nueva propiedad."}
          </p>
        </div>

        {/* Campos del formulario */}
        <div className="grid grid-cols-1 gap-x-5 gap-y-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            {fieldLabel("Nombre", <FaHotel />, "hotel-nombre")}
            <div className="relative">
              <FaHotel className="field-icon" />
              <input
                id="hotel-nombre"
                type="text"
                placeholder="Ingrese el nombre del hotel"
                name="nombre"
                value={formData.nombre}
                onChange={handleChange}
                required
                autoComplete="organization"
                className="field-control pl-11"
              />
            </div>
          </div>

          <div className="sm:col-span-2">
            {fieldLabel("Dirección", <FaMapMarkerAlt />, "hotel-direccion")}
            <div className="relative">
              <FaMapMarkerAlt className="field-icon" />
              <input
                id="hotel-direccion"
                type="text"
                placeholder="Ingrese la dirección del hotel"
                name="direccion"
                value={formData.direccion}
                onChange={handleChange}
                required
                autoComplete="street-address"
                className="field-control pl-11"
              />
            </div>
          </div>

          <div>
            {fieldLabel("Ciudad", <FaCity />, "hotel-ciudad")}
            <div className="relative">
              <FaCity className="field-icon" />
              <input
                id="hotel-ciudad"
                type="text"
                placeholder="Ingrese la ciudad"
                name="ciudad"
                value={formData.ciudad}
                onChange={handleChange}
                required
                autoComplete="address-level2"
                className="field-control pl-11"
              />
            </div>
          </div>

          <div>
            {fieldLabel("NIT", <FaIdCard />, "hotel-nit")}
            <div className="relative">
              <FaIdCard className="field-icon" />
              <input
                id="hotel-nit"
                type="text"
                placeholder="Ingrese el NIT del hotel"
                name="nit"
                value={formData.nit}
                onChange={handleChange}
                required
                className="field-control pl-11"
              />
            </div>
          </div>

          <div className="sm:col-span-2">
            {fieldLabel(
              "Número de Habitaciones",
              <FaBed />,
              "hotel-habitaciones"
            )}
            <div className="relative">
              <FaBed className="field-icon" />
              <input
                id="hotel-habitaciones"
                type="number"
                placeholder="Ingrese el número de habitaciones"
                name="numero_habitaciones"
                value={formData.numero_habitaciones}
                onChange={handleChange}
                required
                min="1"
                className="field-control pl-11"
              />
            </div>
            <p className="mt-1.5 text-xs text-ink-400">
              Capacidad máxima de habitaciones que podrá distribuir el hotel.
            </p>
          </div>
        </div>

        {/* Acciones */}
        <div className="mt-8 flex flex-col-reverse gap-3 border-t border-ink-900/[0.07] pt-6 sm:flex-row">
          {onSave && (
            <button type="button" onClick={onSave} className="btn-outline sm:flex-1">
              Cancelar
            </button>
          )}
          <button type="submit" className="btn-gold sm:flex-1">
            <FaRegSave />
            <span>Guardar</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default HotelForm;
