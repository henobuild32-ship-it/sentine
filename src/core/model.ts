export type Category = 'Surveillance normale' | 'Visiteurs' | 'Véhicules' | 'Incident' | 'Sécurité' | 'Technique' | 'Intervention' | 'Consignes' | 'Autres observations';
export type EntryKind = 'arrival' | 'departure';
export interface Guard { id: string; name: string; username: string; passwordHash: string; }
export interface Settings { id: 'app'; residence: string; whatsapp: string; guards: Guard[]; }
export interface Cycle { id: string; guardId: string; startAt: string; endedAt?: string; state: 'active'|'completed'; }
export interface Punch { id: string; guardId: string; cycleId: string; day: number; kind: EntryKind; at: string; corrected?: boolean; }
export interface JournalEntry { id: string; guardId: string; cycleId: string; day: number; category: Category; description: string; at: string; }
export interface VoiceNote { id: string; guardId: string; cycleId: string; day: number; description: string; at: string; duration: number; mimeType: string; audio: Blob; }
export interface Audit { id: string; guardId: string; at: string; action: string; details: string; targetId?: string; targetType?: 'punch'|'entry'|'voice_index'; }
export interface OutboxItem { id: string; guardId: string; createdAt: string; title: string; text: string; file?: Blob; fileName?: string; state: 'pending'|'prepared'|'shared'; }
