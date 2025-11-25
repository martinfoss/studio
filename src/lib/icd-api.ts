import { unstable_cache } from 'next/cache';
import { IcdEntity, IcdSearchResult } from './types';

const TOKEN_URL = 'https://icdaccessmanagement.who.int/connect/token';
const API_BASE_URL = 'https://id.who.int/icd';

// This function fetches and caches the API access token.
// The token is cached for 3500 seconds (~58 minutes) to avoid re-fetching on every request.
const getAccessToken = unstable_cache(
  async () => {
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
      });

      if (!res.ok) {
        throw new Error(`Failed to fetch token: ${res.statusText}`);
      }

      const data = await res.json();
      return data.access_token as string;
    } catch (error) {
      console.error('Error fetching ICD API access token:', error);
      throw new Error('Could not authenticate with ICD API.');
    }
  },
  ['icd_api_token'],
  { revalidate: 3500 }
);

async function icdApiFetch(endpoint: string, options: RequestInit = {}) {
  const token = await getAccessToken();
  const headers = new Headers(options.headers);
  headers.set('Authorization', `Bearer ${token}`);
  headers.set('API-Version', 'v2');
  headers.set('Accept-Language', 'en');
  headers.set('Accept', 'application/json');

  const res = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
    next: { revalidate: 3600 * 24 }, // Cache API responses for a day
  });

  if (!res.ok) {
    throw new Error(`ICD API request failed: ${res.status} ${res.statusText}`);
  }

  return res.json();
}

// Search for ICD codes
export async function searchIcd(query: string): Promise<IcdSearchResult[]> {
  const params = new URLSearchParams({ q: query, useFlexisearch: 'true' });
  const data = await icdApiFetch(`/release/11/2024-01/mms/search?${params.toString()}`);
  
  return data.destinationEntities.map((entity: any) => ({
    id: entity.id.split('/').pop(),
    code: entity.theCode,
    title: entity.title.replace(/<[/]?em>/g, ''), // Strip <em> tags from title
    definition: entity.definition,
  }));
}

// Get details for a specific entity
export async function getEntity(idOrCode: string): Promise<IcdEntity | null> {
  try {
    const data = await icdApiFetch(`/entity/${idOrCode}`);
    const codeInfo = await icdApiFetch(data.code.replace(API_BASE_URL, ''));
    
    return {
      ...data,
      id: data.id.split('/').pop(),
      code: codeInfo.code,
      definition: data.definition?.label || 'No definition available.',
      title: data.title['@value'],
    };
  } catch (error) {
    console.error(`Failed to fetch entity ${idOrCode}:`, error);
    return null;
  }
}
