import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "./jwt";
import { AuthSession, UserRole } from "@/types";

export async function getSession(request: NextRequest): Promise<AuthSession | null> {
  const cookie = request.cookies.get("auth_token")?.value;
  if (!cookie) return null;
  return verifyToken(cookie);
}

export function unauthorized() {
  return NextResponse.json({ success: false, error: "Unauthorized - please log in" }, { status: 401 });
}

export function forbidden(message = "You do not have permission to perform this action") {
  return NextResponse.json({ success: false, error: message }, { status: 403 });
}

export async function requireAuth(request: NextRequest): Promise<AuthSession | NextResponse> {
  const session = await getSession(request);
  if (!session) return unauthorized();
  return session;
}

export async function requireRole(
  request: NextRequest,
  roles: UserRole[]
): Promise<AuthSession | NextResponse> {
  const session = await getSession(request);
  if (!session) return unauthorized();
  if (!roles.includes(session.role)) return forbidden();
  return session;
}