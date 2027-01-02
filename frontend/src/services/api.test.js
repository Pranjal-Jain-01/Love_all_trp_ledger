import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiClient, ApiError } from './api';

function response(status, body) {
  return {
    status,
    ok: status >= 200 && status < 300,
    json: async () => body,
  };
}

describe('ApiClient authentication lifecycle', () => {
  let client;

  beforeEach(() => {
    localStorage.clear();
    client = new ApiClient();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('refreshes an expired access token, stores rotated tokens, and retries with auth headers', async () => {
    localStorage.setItem('authToken', 'expired-fictional-access');
    localStorage.setItem('refreshToken', 'fictional-refresh-token');
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(response(401, { message: 'Expired' }))
      .mockResolvedValueOnce(response(200, {
        accessToken: 'renewed-fictional-access',
        refreshToken: 'renewed-fictional-refresh',
      }))
      .mockResolvedValueOnce(response(200, { success: true }));
    vi.stubGlobal('fetch', fetchMock);

    const result = await client.get('/protected');

    expect(result).toEqual({ success: true });
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(fetchMock.mock.calls[2][1].headers.Authorization).toBe('Bearer renewed-fictional-access');
    expect(localStorage.getItem('authToken')).toBe('renewed-fictional-access');
    expect(localStorage.getItem('refreshToken')).toBe('renewed-fictional-refresh');
  });

  it('preserves Authorization when a request also supplies custom headers', async () => {
    localStorage.setItem('authToken', 'fictional-access');
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response(200, { success: true })));

    await client.request('/protected', { headers: { 'x-request-id': 'fictional-request' } });

    expect(fetch.mock.calls[0][1].headers).toMatchObject({
      Authorization: 'Bearer fictional-access',
      'x-request-id': 'fictional-request',
    });
  });

  it('clears both tokens and signals auth state when refresh fails', async () => {
    localStorage.setItem('authToken', 'expired-fictional-access');
    localStorage.setItem('refreshToken', 'expired-fictional-refresh');
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(response(401, { message: 'Expired' }))
      .mockResolvedValueOnce(response(401, { message: 'Refresh expired' }));
    vi.stubGlobal('fetch', fetchMock);
    const sessionExpired = vi.fn();
    window.addEventListener('loveall:session-expired', sessionExpired);

    await expect(client.get('/protected')).rejects.toMatchObject({
      name: 'ApiError',
      status: 401,
    });

    expect(localStorage.getItem('authToken')).toBeNull();
    expect(localStorage.getItem('refreshToken')).toBeNull();
    expect(sessionExpired).toHaveBeenCalledTimes(1);
    window.removeEventListener('loveall:session-expired', sessionExpired);
  });

  it('does not refresh on forbidden responses', async () => {
    localStorage.setItem('authToken', 'fictional-access');
    const fetchMock = vi.fn().mockResolvedValue(response(403, { message: 'Forbidden' }));
    vi.stubGlobal('fetch', fetchMock);

    await expect(client.get('/protected')).rejects.toBeInstanceOf(ApiError);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(localStorage.getItem('authToken')).toBe('fictional-access');
  });
});
