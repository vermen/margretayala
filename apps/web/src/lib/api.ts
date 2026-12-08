const API_BASE_URL = process.env.API_URL ?? "http://localhost:3001";

export class ApiUnavailableError extends Error {
  constructor() {
    super("No se pudo contactar la API.");
    this.name = "ApiUnavailableError";
  }
}

/**
 * Llamada a la API desde el servidor. El navegador nunca habla con la API directamente,
 * así que la sesión no depende de CORS ni de cookies compartidas entre orígenes.
 */
export async function callApi(path: string, init: RequestInit = {}): Promise<Response> {
  try {
    return await fetch(`${API_BASE_URL}${path}`, init);
  } catch {
    throw new ApiUnavailableError();
  }
}
