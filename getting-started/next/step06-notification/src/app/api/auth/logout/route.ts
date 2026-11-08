import { serialize } from 'cookie';

// Oneki.js calls the logout endpoint with GET (the default logoutMethod)
export async function GET() {
  return new Response(null, {
    status: 200,
    headers: {
      'Set-Cookie': serialize('username', '', { expires: new Date(0), path: '/' }),
    },
  });
}
