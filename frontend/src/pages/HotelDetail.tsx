import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getHotel, deleteRoomType } from "../services/api";
import type { Hotel, RoomType } from "../services/api";
import RoomTypeForm from "../components/RoomTypeForm";
import Modal from "../components/Modal";
import Alert from "../components/Alert";
import {
  FaBed,
  FaEdit,
  FaHome,
  FaPlus,
  FaTrash,
  FaUserFriends,
} from "react-icons/fa";
import { toast } from "react-toastify";
import { capitalizeName, formatEnum } from "../utils/format";

const badgeStyles: Record<string, string> = {
  ESTANDAR: "bg-cream-100 text-gold-700 border-gold-200",
  JUNIOR: "bg-ink-900/[0.06] text-ink-700 border-ink-900/10",
  SUITE: "bg-gold-100 text-gold-700 border-gold-300",
};

const HotelDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [hotel, setHotel] = useState<Hotel | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingRoom, setEditingRoom] = useState<RoomType | null>(null);
  const [showRoomConfirm, setShowRoomConfirm] = useState<number | null>(null);

  useEffect(() => {
    if (id) {
      getHotel(Number(id))
        .then((response) => {
          setHotel(response.data);
        })
        .catch((err) => {
          console.error("getHotel error:", err);
        });
    } else {
      console.log("useEffect: No id provided");
    }
  }, [id]);

  const handleDeleteRoomType = (roomId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setShowRoomConfirm(roomId);
  };

  const confirmDeleteRoomType = (roomId: number) => {
    if (!hotel) return;
    deleteRoomType(Number(id), roomId)
      .then(() => {
        setHotel({
          ...hotel,
          tipos_habitacion: (hotel.tipos_habitacion ?? []).filter(
            (r) => r.id !== roomId
          ),
        });
        toast.success("Tipo de habitación eliminado exitosamente");
      })
      .catch((err) => {
        toast.error(
          err.response?.data?.message ||
            "Error al eliminar el tipo de habitación"
        );
      });
  };

  const handleSaveRoom = () => {
    getHotel(Number(id)).then((response) => {
      setHotel(response.data);
      setShowAddModal(false);
      setEditingRoom(null);
    });
  };

  const handleHome = () => {
    navigate("/");
  };

  if (!hotel) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-cream-50 text-ink-500">
        <span className="h-10 w-10 animate-spin rounded-full border-2 border-gold-300 border-t-ink-900" />
        <p className="font-display text-xl italic">Cargando...</p>
      </div>
    );
  }

  const rooms = hotel.tipos_habitacion ?? [];
  const habitacionesConfiguradas = rooms.reduce(
    (total, room) => total + room.cantidad,
    0
  );
  const porcentaje =
    hotel.numero_habitaciones > 0
      ? Math.min(
          100,
          Math.round(
            (habitacionesConfiguradas / hotel.numero_habitaciones) * 100
          )
        )
      : 0;
  const restantes = Math.max(
    0,
    hotel.numero_habitaciones - habitacionesConfiguradas
  );

  return (
    <div className="flex min-h-screen flex-col bg-cream-50">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-ink-950/95 text-cream-50 backdrop-blur-xl">
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full border border-gold-400/60 bg-ink-900 font-display text-lg font-semibold text-gold-300">
              D
            </span>
            <div className="leading-tight">
              <p className="font-display text-base font-semibold tracking-[0.18em]">
                DECAMERON
              </p>
              <p className="text-[0.6rem] font-semibold uppercase tracking-[0.26em] text-gold-400">
                Hotel Collection
              </p>
            </div>
          </div>
          <button
            onClick={handleHome}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-cream-100 transition-colors duration-200 hover:border-gold-400/60 hover:text-gold-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400"
            title="Inicio"
            data-testid="home-button"
          >
            <FaHome className="text-sm" />
            Inicio
          </button>
        </nav>
      </header>

      {/* Hero del hotel */}
      <section className="relative overflow-hidden bg-ink-950 text-cream-50">
        <div className="pointer-events-none absolute -right-24 -top-32 h-[24rem] w-[24rem] rounded-full bg-gold-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 left-1/3 h-[20rem] w-[20rem] rounded-full bg-gold-400/10 blur-3xl" />
        <div className="relative mx-auto max-w-6xl px-4 pb-28 pt-12 sm:px-6 sm:pt-16 lg:px-8">
          <span className="eyebrow !text-gold-300">
            <span className="h-px w-6 bg-gold-400/70" />
            Ficha del hotel
          </span>
          <h1 className="mt-3 max-w-3xl font-display text-4xl font-medium leading-tight sm:text-5xl">
            {capitalizeName(hotel.nombre)}
          </h1>

          <div className="mt-8 grid grid-cols-1 gap-x-10 gap-y-3 border-t border-white/10 pt-6 text-sm text-ink-300 sm:grid-cols-2 lg:grid-cols-4">
            <p>
              <span className="block text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-gold-400">
                Dirección:
              </span>{" "}
              {hotel.direccion}
            </p>
            <p>
              <span className="block text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-gold-400">
                Ciudad:
              </span>{" "}
              {hotel.ciudad}
            </p>
            <p>
              <span className="block text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-gold-400">
                NIT:
              </span>{" "}
              {hotel.nit}
            </p>
            <p>
              <span className="block text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-gold-400">
                Número de Habitaciones:
              </span>{" "}
              {hotel.numero_habitaciones}
            </p>
          </div>
        </div>
      </section>

      <main className="relative z-10 mx-auto -mt-16 w-full max-w-6xl flex-grow px-4 pb-20 sm:px-6 lg:px-8">
        {/* Tarjetas de resumen */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="surface-card flex items-center gap-4 p-5">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-ink-900 text-lg text-gold-300">
              <FaBed />
            </span>
            <div>
              <p className="font-display text-3xl font-semibold leading-none text-ink-900">
                {habitacionesConfiguradas}
                <span className="ml-1 text-base font-normal text-ink-400">
                  / {hotel.numero_habitaciones}
                </span>
              </p>
              <p className="mt-1.5 text-[0.66rem] font-semibold uppercase tracking-[0.16em] text-ink-500">
                Habitaciones configuradas
              </p>
            </div>
          </div>
          <div className="surface-card flex items-center gap-4 p-5">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-gold-100 text-lg text-gold-700">
              <FaUserFriends />
            </span>
            <div>
              <p className="font-display text-3xl font-semibold leading-none text-ink-900">
                {rooms.length}
              </p>
              <p className="mt-1.5 text-[0.66rem] font-semibold uppercase tracking-[0.16em] text-ink-500">
                Tipos de habitación
              </p>
            </div>
          </div>
          <div className="surface-card p-5">
            <div className="flex items-center justify-between">
              <p className="text-[0.66rem] font-semibold uppercase tracking-[0.16em] text-ink-500">
                Capacidad utilizada
              </p>
              <span className="font-display text-xl font-semibold text-ink-900">
                {porcentaje}%
              </span>
            </div>
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-cream-200">
              <div
                className="h-full rounded-full bg-gradient-to-r from-gold-300 to-gold-600 transition-all duration-500"
                style={{ width: `${porcentaje}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-ink-500">
              {restantes} habitaciones disponibles por asignar
            </p>
          </div>
        </div>

        {/* Encabezado de tipos de habitación */}
        <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="eyebrow">
              <span className="h-px w-5 bg-gold-500" />
              Distribución
            </span>
            <h2 className="mt-2 text-3xl font-semibold text-ink-900">
              Tipos de Habitación
            </h2>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="btn-gold shrink-0 self-start sm:self-auto"
            data-testid="add-room-type-button"
          >
            <FaPlus className="text-xs" />
            Agregar Tipo de Habitación
          </button>
        </div>

        {/* Listado de tipos de habitación */}
        {rooms.length === 0 ? (
          <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-gold-400/50 bg-white px-6 py-14 text-center shadow-soft">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-gold-100 text-2xl text-gold-700">
              <FaBed />
            </span>
            <h3 className="mt-5 text-2xl font-semibold text-ink-900">
              Sin tipos de habitación configurados
            </h3>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-ink-500">
              Agrega el primer tipo de habitación para distribuir las{" "}
              {hotel.numero_habitaciones} habitaciones disponibles del hotel.
            </p>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {rooms.map((room) => (
              <article
                key={room.id}
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-ink-900/[0.08] bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-gold-400/60 hover:shadow-card"
              >
                <span className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-gold-300 via-gold-500 to-gold-300 opacity-70 transition-opacity duration-300 group-hover:opacity-100" />

                <div className="flex items-start justify-between gap-3">
                  <span
                    className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.16em] ${
                      badgeStyles[room.tipo] ??
                      "border-gold-200 bg-cream-100 text-gold-700"
                    }`}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-current" />
                    {formatEnum(room.tipo)}
                  </span>
                  <div className="flex gap-2 opacity-100 transition-opacity duration-200 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
                    <button
                      onClick={() => setEditingRoom(room)}
                      className="icon-btn !h-8 !w-8 !text-sm"
                      title="Editar"
                      aria-label={`Editar ${formatEnum(room.tipo)} ${formatEnum(room.acomodacion)}`}
                      data-testid={`edit-room-${room.id}`}
                    >
                      <FaEdit />
                    </button>
                    <button
                      onClick={(e) => handleDeleteRoomType(room.id, e)}
                      className="icon-btn !h-8 !w-8 !text-sm hover:!border-red-300 hover:!text-red-600"
                      title="Eliminar"
                      aria-label={`Eliminar ${formatEnum(room.tipo)} ${formatEnum(room.acomodacion)}`}
                      data-testid={`delete-room-${room.id}`}
                    >
                      <FaTrash />
                    </button>
                  </div>
                </div>

                <div className="mt-5 flex items-baseline gap-2">
                  <p className="font-display text-5xl font-semibold leading-none text-ink-900">
                    {room.cantidad}
                  </p>
                  <span className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-400">
                    habitaciones
                  </span>
                </div>

                <dl className="mt-6 space-y-2 border-t border-ink-900/[0.07] pt-4 text-sm">
                  <div className="flex items-center justify-between">
                    <dt className="text-ink-500">Tipo:</dt>
                    <dd className="font-medium text-ink-900">
                      {formatEnum(room.tipo)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-ink-500">Acomodación:</dt>
                    <dd className="font-medium text-ink-900">
                      {formatEnum(room.acomodacion)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-ink-500">Cantidad:</dt>
                    <dd className="font-medium text-ink-900">
                      {room.cantidad}
                    </dd>
                  </div>
                </dl>
              </article>
            ))}
          </div>
        )}

        <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)}>
          <RoomTypeForm hotelId={Number(id)} onSave={handleSaveRoom} />
        </Modal>

        <Modal isOpen={!!editingRoom} onClose={() => setEditingRoom(null)}>
          {editingRoom && (
            <RoomTypeForm
              hotelId={Number(id)}
              roomType={editingRoom}
              onSave={handleSaveRoom}
            />
          )}
        </Modal>

        <Alert
          isOpen={showRoomConfirm !== null}
          onClose={() => setShowRoomConfirm(null)}
          message="¿Seguro que quieres eliminar este tipo de habitación?"
          onConfirm={() => confirmDeleteRoomType(showRoomConfirm!)}
          isConfirmation={true}
        />
      </main>

      <footer className="border-t border-ink-900/[0.06] bg-cream-100/70">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-ink-500 sm:flex-row sm:px-6 lg:px-8">
          <p className="font-medium">
            © {new Date().getFullYear()} Hoteles Decameron. Todos los derechos
            reservados.
          </p>
          <p className="uppercase tracking-[0.2em] text-gold-600">
            Sistema de gestión
          </p>
        </div>
      </footer>
    </div>
  );
};

export default HotelDetail;
