export interface OfficeToken { label: string; sanskrit: string }
export interface PlanetToken { name: string; keyword: string }
export declare const office: Record<'l1' | 'l2' | 'l3' | 'l4' | 'l5', OfficeToken>;
export declare const planet: Record<string, PlanetToken | undefined>;
