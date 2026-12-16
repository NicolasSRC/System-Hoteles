import type { AxiosResponse } from 'axios';

/**
 * Construye una respuesta axios simulada para los tests.
 * Uso: vi.mocked(api.getHotel).mockResolvedValue(mockResponse(hotel))
 */
export const mockResponse = <T = never>(data?: T): AxiosResponse<T> => ({
  data: data as T,
  status: 200,
  statusText: 'OK',
  headers: {} as AxiosResponse['headers'],
  config: {} as AxiosResponse['config'],
});
