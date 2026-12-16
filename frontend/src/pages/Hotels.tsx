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

      {/* Contenido principal */}
      <main className="mx-auto w-full max-w-6xl flex-grow px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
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
