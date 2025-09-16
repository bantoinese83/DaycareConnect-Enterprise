import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { cookies } from 'next/headers';

// Rate limiting store (in production, use Redis or similar)
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();

// Rate limiting configuration
const RATE_LIMITS = {
  '/api/auth': { maxRequests: 5, windowMs: 60000 }, // 5 requests per minute
  '/login': { maxRequests: 10, windowMs: 60000 }, // 10 requests per minute
  '/signup': { maxRequests: 3, windowMs: 60000 }, // 3 requests per minute
  '/auth/reset-password': { maxRequests: 3, windowMs: 300000 }, // 3 requests per 5 minutes
  default: { maxRequests: 100, windowMs: 60000 }, // 100 requests per minute
};

function rateLimit(req: NextRequest): boolean {
  const ip = req.ip || req.headers.get('x-forwarded-for') || 'unknown';
  const pathname = req.nextUrl.pathname;
  
  // Find matching rate limit config
  const config = Object.entries(RATE_LIMITS).find(([path]) => 
    pathname.startsWith(path)
  )?.[1] || RATE_LIMITS.default;
  
  const key = `${ip}:${pathname}`;
  const now = Date.now();
  const entry = rateLimitStore.get(key);
  
  if (!entry || now > entry.resetTime) {
    rateLimitStore.set(key, { count: 1, resetTime: now + config.windowMs });
    return true;
  }
  
  if (entry.count >= config.maxRequests) {
    return false;
  }
  
  entry.count++;
  return true;
}

function addSecurityHeaders(response: NextResponse): NextResponse {
  // CSRF protection
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-XSS-Protection', '1; mode=block');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  
  // Content Security Policy - More permissive for development
  const csp = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "img-src 'self' data: https: blob:",
    "font-src 'self' data: https://fonts.gstatic.com",
    "connect-src 'self' https://*.supabase.co wss://*.supabase.co",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
    "media-src 'self'"
  ].join('; ');
  
  // Temporarily disable CSP to test styling
  // if (process.env.NODE_ENV === 'production') {
  //   response.headers.set('Content-Security-Policy', csp);
  // }
  
  return response;
}

export async function middleware(req: NextRequest) {
  // Apply rate limiting
  if (!rateLimit(req)) {
    return new NextResponse('Too Many Requests', { 
      status: 429,
      headers: {
        'Retry-After': '60',
        'X-RateLimit-Limit': '100',
        'X-RateLimit-Remaining': '0',
        'X-RateLimit-Reset': String(Math.ceil(Date.now() / 1000) + 60)
      }
    });
  }
  
  let response = NextResponse.next();
  
  // Add security headers
  response = addSecurityHeaders(response);
  
  // Handle authentication for protected routes
  if (req.nextUrl.pathname.startsWith('/dashboard')) {
    try {
      const supabase = createServerSupabaseClient({ cookies: cookies() });
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        return NextResponse.redirect(new URL('/login', req.url));
      }
    } catch (error) {
      console.error('Auth middleware error:', error);
      return NextResponse.redirect(new URL('/login', req.url));
    }
  }
  
  // Redirect authenticated users away from auth pages
  if (['/login', '/signup'].includes(req.nextUrl.pathname)) {
    try {
      const supabase = createServerSupabaseClient({ cookies: cookies() });
      const { data: { user } } = await supabase.auth.getUser();
      
      if (user) {
        return NextResponse.redirect(new URL('/dashboard', req.url));
      }
    } catch (error) {
      // Continue to auth page if there's an error
    }
  }
  
  return response;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|public/).*)',
  ],
};
