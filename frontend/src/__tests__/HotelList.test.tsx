import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import HotelList from '../components/HotelList';
import * as api from '../services/api';
import { mockResponse } from './testUtils';
import { useNavigate } from 'react-router-dom'; // Importamos useNavigate para mockearlo
import '@testing-library/jest-dom';

// Mock global de las funciones de la API
vi.mock('../services/api', () => ({
  getHotels: vi.fn(),
  deleteHotel: vi.fn(),
}));

// Mock global de react-router-dom
vi.mock('react-router-dom', async () => {
  const actualModule = await vi.importActual<typeof import('react-router-dom')>('react-router-dom'); // Usamos las funcionalidades reales
  return {
    ...actualModule,
    useNavigate: vi.fn(), // Mockeamos useNavigate como una función vacía
  };
});

describe('HotelList', () => {
  const mockHotels = [
    { id: 1, nombre: 'Hotel A', direccion: 'Calle 1', ciudad: 'Ciudad A', nit: '123', numero_habitaciones: 10 },
  ];

  beforeEach(() => {
    vi.mocked(api.getHotels).mockResolvedValue(mockResponse(mockHotels));
    vi.mocked(api.deleteHotel).mockResolvedValue(mockResponse());
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('renderiza la lista de hoteles al cargar', async () => {
    await act(async () => {
      render(
        <MemoryRouter>
          <HotelList />
        </MemoryRouter>
      );
    });

    await waitFor(() => {
      expect(screen.getByText('Lista de Hoteles')).toBeInTheDocument();
      expect(screen.getByText('Hotel A')).toBeInTheDocument();
      expect(screen.getByText('Calle 1, Ciudad A')).toBeInTheDocument();
    }, { timeout: 2000 });
  });

  it('abre el modal al hacer clic en Agregar Hotel', async () => {
    await act(async () => {
      render(
        <MemoryRouter>
          <HotelList />
        </MemoryRouter>
      );
    });

    await waitFor(() => {
      expect(screen.getByTestId('add-hotel-button')).toBeInTheDocument();
    }, { timeout: 2000 });

    fireEvent.click(screen.getByTestId('add-hotel-button'));
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /agregar hotel/i })).toBeInTheDocument();
    }, { timeout: 2000 });
  });

  it('muestra confirmación al hacer clic en el ícono Eliminar', async () => {
    await act(async () => {
      render(
        <MemoryRouter>
          <HotelList />
        </MemoryRouter>
      );
    });

    await waitFor(() => {
      expect(screen.getByTestId('delete-hotel-1')).toBeInTheDocument();
    }, { timeout: 2000 });

    fireEvent.click(screen.getByTestId('delete-hotel-1'));
    expect(screen.getByText('¿Seguro que quieres eliminar este hotel?')).toBeInTheDocument();
  });

  it('elimina un hotel al confirmar', async () => {
    await act(async () => {
      render(
        <MemoryRouter>
          <HotelList />
        </MemoryRouter>
      );
    });

    await waitFor(() => {
      expect(screen.getByTestId('delete-hotel-1')).toBeInTheDocument();
    }, { timeout: 2000 });

    await act(async () => {
      fireEvent.click(screen.getByTestId('delete-hotel-1'));
      await waitFor(() => {
        expect(screen.getByText('Confirmar')).toBeInTheDocument();
      });
      fireEvent.click(screen.getByText('Confirmar'));
    });

    await waitFor(() => {
      expect(api.deleteHotel).toHaveBeenCalledWith(1);
    }, { timeout: 2000 });
  });

  it('navega a los detalles al hacer clic en la card', async () => {
    const mockNavigate = vi.fn();
    // Sobreescribimos el mock de useNavigate para esta prueba específica
    vi.mocked(useNavigate).mockReturnValue(mockNavigate);

    await act(async () => {
      render(
        <MemoryRouter>
          <HotelList />
        </MemoryRouter>
      );
    });

    await waitFor(() => {
      expect(screen.getByTestId('hotel-card-1')).toBeInTheDocument();
    }, { timeout: 2000 });

    fireEvent.click(screen.getByTestId('hotel-card-1'));
    expect(mockNavigate).toHaveBeenCalledWith('/hoteles/1');
  });
});