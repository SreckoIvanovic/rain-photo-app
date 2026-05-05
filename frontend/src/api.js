export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

// dodaje backend adresu na putanju slike
export function imageUrl(path) {
  return `${API_URL}${path}`;
}

// zajednicki fetch za sve api pozive
export async function apiFetch(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    credentials: 'include',
    ...options,
    headers: {
      ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...options.headers
    }
  });

  const text = await response.text();
  let data = {};

  if (text) {
    try {
      data = JSON.parse(text);
    } catch (error) {
      data = { message: text };
    }
  }

  // neuspjesan odgovor se prikazuje kao greska
  if (!response.ok) {
    throw new Error(data.message || 'Request failed.');
  }

  return data;
}
