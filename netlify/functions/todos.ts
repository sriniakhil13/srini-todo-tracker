import { getStore } from '@netlify/blobs';

export default async (req: Request) => {
  // Enable CORS if accessed from different origin
  const headers = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };

  if (req.method === 'OPTIONS') {
    return new Response(null, { headers });
  }

  try {
    const store = getStore('taskpulse-store');

    if (req.method === 'GET') {
      const data = await store.get('app-data', { type: 'json' });
      return new Response(JSON.stringify(data || { todos: null, categories: null }), {
        status: 200,
        headers,
      });
    }

    if (req.method === 'POST') {
      const body = await req.json();
      await store.setJSON('app-data', {
        todos: body.todos,
        categories: body.categories,
        updatedAt: new Date().toISOString(),
      });

      return new Response(
        JSON.stringify({ success: true, updatedAt: new Date().toISOString() }),
        { status: 200, headers }
      );
    }

    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers,
    });
  } catch (error: any) {
    console.error('Netlify Blobs Error:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'Failed to interact with Netlify Blobs' }),
      { status: 500, headers }
    );
  }
};

export const config = {
  path: '/api/todos',
};
