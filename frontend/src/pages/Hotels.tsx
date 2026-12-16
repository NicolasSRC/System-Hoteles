import React from "react";
import HotelList from "../components/HotelList";

const Hotels: React.FC = () => {
  return (
    <div className="flex min-h-screen flex-col bg-cream-50">
      {/* Header con marca */}
      <header className="sticky top-0 z-30 border-b border-ink-900/[0.06] bg-cream-50/85 backdrop-blur-xl">
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full border border-gold-400/60 bg-ink-900 font-display text-lg font-semibold text-gold-300 shadow-soft">
              D
            </span>
            <div className="leading-tight">
              <p className="font-display text-lg font-semibold tracking-[0.18em] text-ink-900">
                DECAMERON
              </p>
              <p className="text-[0.62rem] font-semibold uppercase tracking-[0.28em] text-gold-600">
                Hotel Collection
              </p>
            </div>
          </div>
          <span className="hidden items-center gap-2 rounded-full border border-ink-900/10 bg-white/70 px-4 py-1.5 text-xs font-semibold text-ink-600 shadow-sm sm:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-gold-500" />
            Panel de gestión
          </span>
        </nav>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-ink-950 text-cream-50">
        <div className="pointer-events-none absolute -right-32 -top-40 h-[26rem] w-[26rem] rounded-full bg-gold-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-48 -left-24 h-[22rem] w-[22rem] rounded-full bg-gold-400/10 blur-3xl" />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, #f4ead7 1px, transparent 0)",
            backgroundSize: "26px 26px",
          }}
        />
        <div className="relative mx-auto max-w-6xl px-4 pb-28 pt-14 sm:px-6 sm:pt-16 lg:px-8">
          <span className="eyebrow !text-gold-300">
            <span className="h-px w-6 bg-gold-400/70" />
            Sistema de gestión hotelera
          </span>
          <h1 className="mt-4 max-w-3xl font-display text-4xl font-medium leading-[1.1] text-cream-50 sm:text-5xl">
            Administra hoteles y su{" "}
            <em className="font-normal italic text-gold-300">
              inventario de habitaciones
            </em>
          </h1>
          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-ink-300 sm:text-base">
            Desde este panel se puede registrar cada hotel con su capacidad
            máxima de habitaciones y distribuirla en tipos de habitación
            —Estándar, Junior y Suite— con las acomodaciones permitidas para
            cada uno. El sistema valida automáticamente que la suma no supere el
            total del hotel.
          </p>
          <div className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-xs font-medium text-ink-300">
            <span>1. Registro del hotel y su capacidad</span>
            <span className="text-gold-500" aria-hidden="true">
              ·
            </span>
            <span>2. Asignación de tipos de habitación</span>
            <span className="text-gold-500" aria-hidden="true">
              ·
            </span>
            <span>3. Control del cupo disponible</span>
          </div>
        </div>
      </section>

      {/* Contenido principal */}
      <main className="relative z-10 mx-auto -mt-16 w-full max-w-6xl flex-grow px-4 pb-20 sm:px-6 lg:px-8">
        <HotelList />
      </main>

      {/* Footer */}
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

export default Hotels;
