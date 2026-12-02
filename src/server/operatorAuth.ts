import { timingSafeEqual } from 'node:crypto';

interface OperatorAuthRequest {
  headers?: {
    authorization?: string;
    'x-linux-jedi-operator-token'?: string;
  };
}

function tokensMatchConstantTime(candidate: string, required: string): boolean {
  if (candidate.length < 32 || required.length < 32) return false;
  const candidateBytes = Buffer.from(candidate, 'utf8');
  const requiredBytes = Buffer.from(required, 'utf8');
  return candidateBytes.length === requiredBytes.length && timingSafeEqual(candidateBytes, requiredBytes);
}

export function hasPrivilegedOperatorRequestAuth(req: OperatorAuthRequest, requiredToken: string): boolean {
  const authorization = req.headers?.authorization;
  const bearer = authorization?.toLowerCase().startsWith('bearer ') ? authorization.slice(7).trim() : '';
  const headerToken = req.headers?.['x-linux-jedi-operator-token'] || '';
  const candidate = bearer || headerToken;
  return tokensMatchConstantTime(candidate, requiredToken.trim());
}
