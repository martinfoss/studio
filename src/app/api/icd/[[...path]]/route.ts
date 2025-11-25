
import {NextRequest, NextResponse} from 'next/server';

const TOKEN_URL = 'https://icdaccessmanagement.who.int/connect/token';
const API_BASE_URL = 'https://id.who.int/icd';

let accessToken: string | null = null;
let tokenExpiry: number | null = null;

async function getAccessToken() {
  // If we have a token and it's not expired (with a 60s buffer), use it.
  if (accessToken && tokenExpiry && Date.now() < tokenExpiry - 60000) {
    return accessToken;
  }

  const clientId = process.env.ICD_API_CLIENT_ID;
  const clientSecret = process.env.ICD_API_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error('ICD API client ID or secret is not configured.');
  }

  try {
    const res = await fetch(TOKEN_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        grant_type: 'client_credentials',
        client_id: clientId,
        client_secret: clientSecret,
        scope: 'icdapi_access',
      }),
      cache: 'no-store', // Prevent caching of the token request
    });

    if (!res.ok) {
      const errorText = await res.text();
      console.error(`Failed to fetch token: ${res.statusText}`, errorText);
      throw new Error(`Failed to fetch token: ${res.statusText}`);
    }

    const data = await res.json();
    accessToken = data.access_token;
    // expires_in is in seconds, convert to milliseconds
    tokenExpiry = Date.now() + data.expires_in * 1000;
    return accessToken;
  } catch (error) {
    console.error('Error fetching ICD API access token:', error);
    throw new Error('Could not authenticate with ICD API.');
  }
}

async function handler(
  req: NextRequest,
  {params}: {params: {path: string[]}}
) {
  try {
    const token = await getAccessToken();
    const icdPath = params.path.join('/');
    const searchParams = req.nextUrl.search;
    const fullUrl = `${API_BASE_URL}/${icdPath}${searchParams}`;

    const language = req.headers.get('Accept-Language') || 'en';

    // Create a new Headers object instead of cloning from the incoming request.
    const headers = new Headers();
    headers.set('Authorization', `Bearer ${token}`);
    headers.set('API-Version', 'v2');
    headers.set('Accept-Language', language);
    headers.set('Accept', 'application/json');

    const icdResponse = await fetch(fullUrl, {
      headers: headers,
      // Use a short cache time for proxied requests
      next: { revalidate: 3600 },
    });

    if (!icdResponse.ok) {
      const errorBody = await icdResponse.text();
      return new NextResponse(errorBody, {
        status: icdResponse.status,
        statusText: icdResponse.statusText,
      });
    }

    const data = await icdResponse.json();

    return NextResponse.json(data);
  } catch (error: any) {
    console.error('[ICD API PROXY ERROR]', error);
    return new NextResponse(
      JSON.stringify({error: 'Internal Server Error', details: error.message}),
      {
        status: 500,
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
  }
}

export {handler as GET};
