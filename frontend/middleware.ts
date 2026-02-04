import { NextRequest, NextResponse } from 'next/server'

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname

  // Protected routes that require session state
  const protectedRoutes = ['/audio-guide', '/completion']

  // Check if the route is protected
  if (protectedRoutes.includes(pathname)) {
    // Get session state from cookies or headers
    // For now, we'll rely on client-side route guards
    // In a production app, you might store session state in cookies or server-side
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
}
