import { IcdEntity, IcdSearchResult } from './types';

// This is the new base URL for our internal API route
const API_BASE_URL = '/api/icd';

async function internalIcdApiFetch(endpoint: string, language: string = 'en') {
  // We're now fetching from our own API route.
  // The API route will handle authentication and forwarding to the actual ICD API.
  const res = await fetch(`${API_BASE_URL}${endpoint}`, {
    // We can cache the results of our internal API calls.
    next: { revalidate: 3600 * 24 }, // Cache API responses for a day
    headers: {
      'Accept-Language': language,
    }
  });

  if (!res.ok) {
    const errorBody = await res.text();
    console.error(`Internal ICD API request failed: ${res.status} ${res.statusText}`, errorBody);
    throw new Error(`Internal ICD API request failed: ${res.status} ${res.statusText}`);
  }

  return res.json();
}

// Search for ICD codes
export async function searchIcd(query: string, language: string = 'en'): Promise<IcdSearchResult[]> {
  const params = new URLSearchParams({ q: query, useFlexisearch: 'true' });
  // The endpoint path remains the same, but it's now relative to our internal API
  const data = await internalIcdApiFetch(`/release/11/2024-01/mms/search?${params.toString()}`, language);

  if (!data.destinationEntities) {
    return [];
  }

  return data.destinationEntities.map((entity: any) => ({
    id: entity.id.split('/').pop(),
    code: entity.theCode,
    title: entity.title.replace(/<[^>]*>/g, ''), // Strip all HTML tags from title
    definition: entity.definition,
  }));
}

// Get details for a specific entity
export async function getEntity(idOrCode: string, language: string = 'en'): Promise<IcdEntity | null> {
  try {
    const data = await internalIcdApiFetch(`/entity/${idOrCode}`, language);
    const codeInfo = await internalIcdApiFetch(data.code.substring(data.code.indexOf('/entity')), language);
    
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
