// app/api/metrics/route.ts
import { NextRequest, NextResponse } from 'next/server';
import client from 'prom-client';

// Create a registry
const register = new client.Registry();
client.collectDefaultMetrics({ register });

// Example custom counter
const httpRequestCounter = new client.Counter({
  name: 'nextjs_http_requests_total',
  help: 'Total HTTP requests',
  labelNames: ['method', 'route', 'statusCode'],
});
register.registerMetric(httpRequestCounter);

export async function GET(req: NextRequest) {
  // Increment counter for each scrape request (optional)
  httpRequestCounter.inc({ method: 'GET', route: '/api/metrics', statusCode: 200 });

  const metrics = await register.metrics();

  return new NextResponse(metrics, {
    status: 200,
    headers: {
      'Content-Type': register.contentType,
    },
  });
}
