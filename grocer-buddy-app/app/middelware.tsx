import { NextRequest, NextResponse } from 'next/server';
import client from 'prom-client';

// Create a registry
const register = new client.Registry();
client.collectDefaultMetrics({ register });

// Counter to track requests
const httpRequestCounter = new client.Counter({
  name: 'nextjs_http_requests_total',
  help: 'Total HTTP requests',
  labelNames: ['method', 'route', 'statusCode'],
});
register.registerMetric(httpRequestCounter);

// Export the registry so you can use it in /api/metrics
export { register };

export function middleware(req: NextRequest) {
  const url = req.nextUrl.pathname;

  // Skip metrics endpoint to avoid counting scrape requests
  if (url === '/api/metrics') {
    return NextResponse.next();
  }

  // Increment counter
  httpRequestCounter.inc({ method: req.method, route: url, statusCode: 200 });

  return NextResponse.next();
}

// Specify paths where middleware should run
export const config = {
  matcher: '/((?!_next/static|_next/image|favicon.ico).*)',
};
