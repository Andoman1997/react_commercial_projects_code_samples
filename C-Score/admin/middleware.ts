import { NextRequest, NextResponse } from 'next/server';
import { parseJwt } from '@/lib/helpers';
import { userRole } from '@/lib/client/auth';
import { cookies } from 'next/headers';

/**
 * Next.js middleware for authentication and authorization.
 * 
 * Features:
 * - Token validation and expiration checking
 * - Automatic redirects for unauthenticated users
 * - Role-based access control
 * - Invitation link handling
 * - Cookie management
 * 
 * Runs on edge runtime for optimal performance.
 */
export async function middleware(req: NextRequest) {
  const { nextUrl } = req;

  // Handle invitation links
  if (
    nextUrl.searchParams.has('invitation') &&
    nextUrl.searchParams.has('hash')
  ) {
    return NextResponse.redirect(new URL('/invitation', req.url));
  }

  // Check for authentication token
  const token = (await cookies()).get('access_token')?.value;

  if (!token) {
    return NextResponse.redirect(new URL('/auth/signin', req.url));
  }

  // Validate token expiration
  const decodedToken = parseJwt(token);
  const currentTime = Math.floor(Date.now() / 1000);
  const tokenExpires = new Date(decodedToken?.expires).getTime() / 1000;

  if (decodedToken && tokenExpires <= currentTime) {
    // Token expired - clear cookies and redirect
    const response = NextResponse.redirect(new URL('/auth/signin', req.url));
    response.cookies.delete('access_token');
    response.cookies.delete('session');
    return response;
  }

  // Role-based access control
  if (userRole === 'Manager') {
    return NextResponse.redirect(new URL('/dashboard', req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!auth/signin|auth/signup|auth/forgot-password|auth/reset-password|auth/google/token|api|_next/static|_next/image|favicon.ico|public).*)',
  ],
};

