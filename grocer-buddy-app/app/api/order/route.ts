import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        // Validate required fields
        if (!body.RequesterId || !body.TownId || !body.Products) {
            return NextResponse.json(
                { error: 'Missing required fields: RequesterId, TownId, or Products' },
                { status: 400 }
            );
        }

        // Validate products array
        if (!Array.isArray(body.Products) || body.Products.length === 0) {
            return NextResponse.json(
                { error: 'Products must be a non-empty array' },
                { status: 400 }
            );
        }

        // Forward to backend C# API
        const backendUrl = process.env.BACKEND_API_URL || 'http://localhost:5083';
        const response = await fetch(`${backendUrl}/api/order`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(body),
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error('Backend API error:', errorText);
            return NextResponse.json(
                { error: errorText || 'Failed to create order' },
                { status: response.status }
            );
        }

        const data = await response.json();
        return NextResponse.json(data, { status: 201 });
    } catch (error: any) {
        console.error('Order API error:', error);
        return NextResponse.json(
            { error: error.message || 'Internal server error' },
            { status: 500 }
        );
    }
}
