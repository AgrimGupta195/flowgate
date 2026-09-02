export function getUserIdFromToken(token: string): string | null {
  try {
    const payload = JSON.parse(atob(token.split('.')[1])) as { sub?: string };
    return payload.sub ?? null;
  } catch {
    return null;
  }
}

export function storeAuthTokens(accessToken: string, refreshToken: string) {
  localStorage.setItem('token', accessToken);
  localStorage.setItem('refreshToken', refreshToken);

  const userId = getUserIdFromToken(accessToken);
  if (userId) {
    localStorage.setItem('userId', userId);
  }
}

export function clearAuth() {
  localStorage.removeItem('token');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('userId');
}

export function isAuthenticated(): boolean {
  return Boolean(localStorage.getItem('token'));
}
