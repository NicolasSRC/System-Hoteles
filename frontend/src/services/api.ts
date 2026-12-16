import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000/api",
});

// Interfaz para un hotel
export interface Hotel {
  id: number;
  nombre: string;
  direccion: string;
  ciudad: string;
  nit: string;
  numero_habitaciones: number;
  tipos_habitacion?: RoomType[]; // Opcional, ya que no siempre se incluye
}

// Interfaz para los datos enviados al crear/actualizar un hotel
export interface HotelData {
  nombre: string;
  direccion: string;
  ciudad: string;
  nit: string;
  numero_habitaciones: number;
}

// Valores válidos de tipo de habitación y acomodación (espejo de las reglas del backend)
export type TipoHabitacion = "ESTANDAR" | "JUNIOR" | "SUITE";
export type Acomodacion = "SENCILLA" | "DOBLE" | "TRIPLE" | "CUADRUPLE";

// Interfaz para un tipo de habitación
export interface RoomType {
  id: number;
  tipo: TipoHabitacion;
  acomodacion: Acomodacion;
  cantidad: number;
}

// Interfaz para los datos enviados al crear/actualizar un tipo de habitación
export interface RoomTypeData {
  tipo: TipoHabitacion;
  acomodacion: Acomodacion;
  cantidad: number;
}

// Obtener lista de hoteles
export const getHotels = () => api.get<Hotel[]>("/hoteles");

// Crear un hotel
export const createHotel = (data: HotelData) =>
  api.post<Hotel>("/hoteles", data);

// Obtener un hotel por ID
export const getHotel = (id: number) => api.get<Hotel>(`/hoteles/${id}`);

// Actualizar un hotel
export const updateHotel = (id: number, data: HotelData) =>
  api.put<Hotel>(`/hoteles/${id}`, data);

// Eliminar un hotel
export const deleteHotel = (id: number) => api.delete<void>(`/hoteles/${id}`);

// Crear un tipo de habitación
export const createRoomType = (hotelId: number, data: RoomTypeData) =>
  api.post<RoomType>(`/hoteles/${hotelId}/habitaciones`, data);

// Actualizar un tipo de habitación
export const updateRoomType = (
  hotelId: number,
  id: number,
  data: RoomTypeData
) =>
  api.put<RoomType>(`/hoteles/${hotelId}/habitaciones/${id}`, data);

// Eliminar un tipo de habitación
export const deleteRoomType = (hotelId: number, id: number) =>
  api.delete<void>(`/hoteles/${hotelId}/habitaciones/${id}`);
