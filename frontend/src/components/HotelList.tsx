import React, { useEffect, useState } from "react";
import { getHotels, deleteHotel } from "../services/api";
import type { Hotel } from "../services/api";
import { useNavigate } from "react-router-dom";
import HotelForm from "./HotelForm";
import Modal from "./Modal";
import Alert from "./Alert";
import { toast } from "react-toastify";
import {
  FaBed,
  FaBuilding,
  FaEdit,
  FaMapMarkerAlt,
  FaPlus,
  FaTrash,
} from "react-icons/fa";
import { capitalizeName } from "../utils/format";

const HotelList: React.FC = () => {
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingHotel, setEditingHotel] = useState<Hotel | null>(null);
  const [showConfirm, setShowConfirm] = useState<number | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!showModal && !editingHotel) {
      getHotels().then((response) => setHotels(response.data));
    }
  }, [showModal, editingHotel]);

  const handleDelete = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setShowConfirm(id);
  };

  const confirmDelete = (id: number) => {
    deleteHotel(id)
      .then(() => {
        setHotels(hotels.filter((hotel) => hotel.id !== id));
        toast.success("Hotel eliminado exitosamente");
      })
      .catch((err) => {
        toast.error(err.response?.data?.message || "Error al eliminar el hotel");
      });
  };

  const handleEdit = (hotel: Hotel, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingHotel(hotel);
  };

  const handleFormSave = () => {
    setShowModal(false);
    setEditingHotel(null);
    getHotels().then((response) => setHotels(response.data));
  };

  const totalHabitaciones = hotels.reduce(
    (total, hotel) => total + hotel.numero_habitaciones,
    0
  );
  const totalCiudades = new Set(
    hotels.map((hotel) => hotel.ciudad.trim().toLowerCase())
  ).size;

  return (
    <div className="rounded-[1.75rem] border border-ink-900/[0.07] bg-white/95 p-6 shadow-card backdrop-blur sm:p-8 lg:p-10">
      {/* Encabezado de la sección */}
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="eyebrow">
            <span className="h-px w-5 bg-gold-500" />
            Directorio
          </span>
          <h2 className="mt-2 text-3xl font-semibold text-ink-900 sm:text-4xl">
            Lista de Hoteles
          </h2>
          <p className="mt-2 max-w-md text-sm text-ink-500">
            Selecciona un hotel para administrar sus tipos de habitación.
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="btn-gold shrink-0 self-start md:self-auto"
          data-testid="add-hotel-button"
        >
          <FaPlus className="text-xs" />
          Agregar Hotel
        </button>
      </div>

      {/* Métricas rápidas */}
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex items-center gap-4 rounded-2xl border border-ink-900/[0.06] bg-cream-50 px-5 py-4">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-ink-900 text-gold-300">
            <FaBuilding />
          </span>
          <div>
            <p className="font-display text-2xl font-semibold leading-none text-ink-900">
              {hotels.length}
            </p>
            <p className="mt-1 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-ink-500">
              Hoteles registrados
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4 rounded-2xl border border-ink-900/[0.06] bg-cream-50 px-5 py-4">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gold-100 text-gold-700">
            <FaBed />
          </span>
          <div>
            <p className="font-display text-2xl font-semibold leading-none text-ink-900">
              {totalHabitaciones}
            </p>
            <p className="mt-1 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-ink-500">
              Habitaciones totales
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4 rounded-2xl border border-ink-900/[0.06] bg-cream-50 px-5 py-4">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gold-100 text-gold-700">
            <FaMapMarkerAlt />
          </span>
          <div>
            <p className="font-display text-2xl font-semibold leading-none text-ink-900">
              {totalCiudades}
            </p>
            <p className="mt-1 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-ink-500">
              Ciudades con presencia
            </p>
          </div>
        </div>
      </div>

      {/* Listado o estado vacío */}
      {hotels.length === 0 ? (
        <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-dashed border-gold-400/50 bg-cream-50 px-6 py-14 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-gold-100 text-2xl text-gold-700">
            <FaBuilding />
          </span>
          <h3 className="mt-5 text-2xl font-semibold text-ink-900">
            Aún no hay hoteles registrados
          </h3>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-ink-500">
            Usa el botón «Agregar Hotel» para crear tu primera propiedad y
            comenzar a configurar sus habitaciones.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {hotels.map((hotel, index) => (
            <article
              key={hotel.id}
              onClick={() => navigate(`/hoteles/${hotel.id}`)}
              className="group relative flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-ink-900/[0.08] bg-white p-6 transition-all duration-300 hover:-translate-y-1.5 hover:border-gold-400/60 hover:shadow-card focus-within:border-gold-400/60"
              style={{ animationDelay: `${index * 60}ms` }}
              data-testid={`hotel-card-${hotel.id}`}
            >
              {/* Línea decorativa superior */}
              <span className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-gold-300 via-gold-500 to-gold-300 opacity-70 transition-opacity duration-300 group-hover:opacity-100" />

              <div className="flex items-start justify-between gap-3">
                <span className="inline-flex items-center gap-2 rounded-full bg-cream-100 px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-gold-700">
                  Hotel
                </span>
                <div className="flex gap-2 opacity-100 transition-opacity duration-200 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
                  <button
                    onClick={(e) => handleEdit(hotel, e)}
                    className="icon-btn !h-8 !w-8 !text-sm"
                    title="Editar"
                    aria-label={`Editar ${hotel.nombre}`}
                    data-testid={`edit-hotel-${hotel.id}`}
                  >
                    <FaEdit />
                  </button>
                  <button
                    onClick={(e) => handleDelete(hotel.id, e)}
                    className="icon-btn !h-8 !w-8 !text-sm hover:!border-red-300 hover:!text-red-600"
                    title="Eliminar"
                    aria-label={`Eliminar ${hotel.nombre}`}
                    data-testid={`delete-hotel-${hotel.id}`}
                  >
                    <FaTrash />
                  </button>
                </div>
              </div>

              <h3 className="mt-4 font-display text-2xl font-semibold leading-snug text-ink-900 transition-colors duration-300 group-hover:text-gold-700">
                {capitalizeName(hotel.nombre)}
              </h3>

              <p className="mt-2 flex items-start gap-2 text-sm text-ink-500">
                <FaMapMarkerAlt className="mt-0.5 shrink-0 text-gold-600" />
                <span>
                  {hotel.direccion}, {hotel.ciudad}
                </span>
              </p>

              <div className="mt-6 flex items-end justify-between border-t border-ink-900/[0.07] pt-4">
                <div>
                  <p className="text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-ink-400">
                    NIT
                  </p>
                  <p className="mt-0.5 text-sm font-medium text-ink-700">
                    {hotel.nit}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-ink-400">
                    Habitaciones
                  </p>
                  <p className="mt-0.5 flex items-center justify-end gap-1.5 text-sm font-semibold text-ink-900">
                    <FaBed className="text-gold-600" />
                    {hotel.numero_habitaciones}
                  </p>
                </div>
              </div>

              <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-gold-700 transition-transform duration-300 group-hover:translate-x-1">
                Ver detalle
                <span aria-hidden="true">→</span>
              </span>
            </article>
          ))}
        </div>
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)}>
        <HotelForm onSave={handleFormSave} />
      </Modal>

      <Modal isOpen={!!editingHotel} onClose={() => setEditingHotel(null)}>
        {editingHotel && (
          <HotelForm hotel={editingHotel} onSave={handleFormSave} />
        )}
      </Modal>

      <Alert
        isOpen={showConfirm !== null}
        onClose={() => setShowConfirm(null)}
        message="¿Seguro que quieres eliminar este hotel?"
        onConfirm={() => confirmDelete(showConfirm!)}
        isConfirmation={true}
      />
    </div>
  );
};

export default HotelList;
