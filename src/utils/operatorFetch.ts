const OPERATOR_TOKEN_SESSION_KEY = 'linux-jedi.operatorToken';

export async function fetchWithOperatorToken(
  input: RequestInfo | URL,
  init: RequestInit,
): Promise<Response> {
  let token = window.sessionStorage.getItem(OPERATOR_TOKEN_SESSION_KEY)?.trim() || '';
  if (!token) {
    token =
      window
        .prompt(
          'Podaj LINUX_JEDI_OPERATOR_TOKEN (co najmniej 32 znaki). Token pozostanie w pamięci tej karty do jej zamknięcia.',
        )
        ?.trim() || '';
  }
  if (token.length < 32) {
    throw new Error('Wymagany jest prawidłowy token operatora (minimum 32 znaki).');
  }

  window.sessionStorage.setItem(OPERATOR_TOKEN_SESSION_KEY, token);
  const headers = new Headers(init.headers);
  headers.set('X-Linux-Jedi-Operator-Token', token);
  const response = await fetch(input, { ...init, headers });
  if (response.status === 401) {
    window.sessionStorage.removeItem(OPERATOR_TOKEN_SESSION_KEY);
  }
  return response;
}
