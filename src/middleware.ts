import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  // Check if it's the root path
  if (request.nextUrl.pathname === '/' || request.nextUrl.pathname === '') {
    // Redirect to dashboard
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }
}

export const config = {
  matcher: ['/'],
};
