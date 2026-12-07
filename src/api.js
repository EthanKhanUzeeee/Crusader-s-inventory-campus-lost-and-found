const endpoint = import.meta.env.VITE_APPS_SCRIPT_URL?.trim();
export const apiConfigured = Boolean(endpoint);

export class ApiError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

async function request(action, fields, { method = 'GET', token, signal } = {}) {
  if (!endpoint) {
    throw new ApiError('SETUP_REQUIRED', 'Set VITE_APPS_SCRIPT_URL to enable the campus service.');
  }

  const url = new URL(endpoint);
  const options = { method, redirect: 'follow', signal };
  if (method === 'POST') {
    options.headers = { 'Content-Type': 'text/plain;charset=utf-8' };
    options.body = JSON.stringify({ ...fields, action, ...(token ? { token } : {}) });
  } else {
    url.searchParams.set('action', action);
    Object.entries(fields).forEach(([key, value]) => {
      if (value !== undefined && value !== '') url.searchParams.set(key, value);
    });
    options.cache = 'no-store';
  }

  let response;
  try {
    response = await fetch(url, options);
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new ApiError('NETWORK', 'Could not reach the campus service. Check the connection and try again.');
  }
  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new ApiError('INVALID_RESPONSE', 'The campus service returned an unexpected response. Check the Apps Script deployment.');
  }
  if (!response.ok || !payload.ok) {
    throw new ApiError(payload.error?.code || 'REQUEST_FAILED', payload.error?.message || 'The request could not be completed.');
  }
  return payload.data;
}

export function getPublic(action, fields = {}, signal) {
  return request(action, fields, { signal });
}

export function post(action, fields = {}, token, signal) {
  return request(action, fields, { method: 'POST', token, signal });
}
