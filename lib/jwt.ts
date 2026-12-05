import { SignJWT, jwtVerify, type JWTPayload } from "jose";

export const ADMIN_COOKIE_NAME = "elevore_admin_token";
export const ADMIN_TOKEN_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

export interface AdminTokenPayload extends JWTPayload {
  sub: string;
  username: string;
  name: string;
  role: string;
}

function getJwtSecretKey(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error("JWT_SECRET must be set and at least 16 characters long.");
  }
  return new TextEncoder().encode(secret);
}

export async function signAdminToken(payload: {
  id: number;
  username: string;
  name: string;
  role: string;
}): Promise<string> {
  return new SignJWT({
    username: payload.username,
    name: payload.name,
    role: payload.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(String(payload.id))
    .setIssuedAt()
    .setExpirationTime(`${ADMIN_TOKEN_MAX_AGE}s`)
    .sign(getJwtSecretKey());
}

export async function verifyAdminToken(token: string): Promise<AdminTokenPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecretKey(), {
      algorithms: ["HS256"],
    });
    if (!payload.sub || typeof payload.username !== "string") {
      return null;
    }
    return payload as AdminTokenPayload;
  } catch {
    return null;
  }
}
