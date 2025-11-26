import { IcdEntity, IcdSearchResult } from './types';

function getBaseUrl() {
  if (typeof window !== 'undefined') {
    // browser should use relative url
    return '';
  }
  if (process.env.VERCEL_URL) {
    // vercel
    return `https://${process.env.VERCEL_URL}`;
  }
  // assume localhost
  return `http://localhost:${process.env.PORT ?? 9002}`;
}


// This is the new base URL for our internal API route
const API_BASE_URL = '/api/icd';

async function internalIcdApiFetch(endpoint: string) {
  const baseUrl = getBaseUrl();
  // We're now fetching from our own API route.
  // The API route will handle authentication and forwarding to the actual ICD API.
  const res = await fetch(`${baseUrl}${API_BASE_URL}${endpoint}`, {
    // We can cache the results of our internal API calls.
    next: { revalidate: 3600 * 24 }, // Cache API responses for a day
  });

  if (!res.ok) {
    const errorBody = await res.text();
    console.error(`Internal ICD API request failed: ${res.status} ${res.statusText}`, errorBody);
    // For 404s, we don't want to throw an error, just return null
    if (res.status === 404) {
      return null;
    }
    throw new Error(`Internal ICD API request failed: ${res.status} ${res.statusText}`);
  }

  return res.json();
}

// Search for ICD codes
export async function searchIcd(query: string): Promise<IcdSearchResult[]> {
  const params = new URLSearchParams({ q: query, useFlexisearch: 'true' });
  // The endpoint path remains the same, but it's now relative to our internal API
  const data = await internalIcdApiFetch(`/release/11/2024-01/mms/search?${params.toString()}`);

  if (!data.destinationEntities) {
    return [];
  }

  return data.destinationEntities.map((entity: any) => ({
    id: entity.id.split('/').pop(),
    code: entity.theCode,
    title: entity.title.replace(/<[^>]*>/g, ''), // Strip all HTML tags from title
    // The definition from search is often sparse, so we'll fetch it on demand.
    description: '', 
  }));
}

// Get details for a specific entity
export async function getEntity(idOrCode: string): Promise<IcdEntity | null> {
  try {
    const entityId = idOrCode.split('/').pop() || idOrCode;
    const data = await internalIcdApiFetch(`/entity/${entityId}`);

    if(!data) return null;

    // The 'code' property might not exist, so we default to an empty string.
    let code = data.code || '';
    
    // Sometimes the API returns a full URL for the code, we need to fetch it.
    if (code.startsWith('http')) {
        try {
            const codeInfo = await internalIcdApiFetch(code.substring(code.indexOf('/entity')));
            code = codeInfo.code;
        } catch (e) {
            console.error('Could not fetch code info', e);
        }
    }
    
    return {
      ...data,
      id: data['@id'].split('/').pop(),
      code: code,
      description: data.definition?.['@value'] || 'No description available.',
      title: data.title?.['@value']?.replace(/<[^>]*>/g, '') || data.title,
    };
  } catch (error) {
    console.error(`Failed to fetch entity ${idOrCode}:`, error);
    return null;
  }
}
