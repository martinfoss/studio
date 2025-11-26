// A simplified type for a search result item from the ICD API
export type IcdSearchResult = {
  id: string; // The unique ID of the entity, e.g., "1843201402"
  code: string; // The ICD code, e.g., "1A00"
  title: string; // The title of the entity, e.g., "Cholera"
  description: string; // A short description
};

// A more detailed type for a single ICD entity
export type IcdEntity = {
  '@context': string;
  '@id': string;
  id: string;
  title: string;
  description: string;
  parent: string[];
  child?: string[];
  code: string;
  browserUrl: string;
  inclusion?: { label: string }[];
  exclusion?: { label: string }[];
};
