import Dexie, { type EntityTable } from 'dexie';
import type { Audit, Cycle, JournalEntry, OutboxItem, Punch, Settings, VoiceNote } from './model';

export class SentinelDB extends Dexie {
  settings!: EntityTable<Settings, 'id'>;
  cycles!: EntityTable<Cycle, 'id'>;
  punches!: EntityTable<Punch, 'id'>;
  entries!: EntityTable<JournalEntry, 'id'>;
  voices!: EntityTable<VoiceNote, 'id'>;
  audit!: EntityTable<Audit, 'id'>;
  outbox!: EntityTable<OutboxItem, 'id'>;
  constructor() {
    super('sentinelle-local');
    this.version(1).stores({ settings: 'id', cycles: 'id, guardId, state, startAt', punches: 'id, guardId, cycleId, day, kind, at', entries: 'id, guardId, cycleId, day, at, category', voices: 'id, guardId, cycleId, day, at', audit: 'id, guardId, at', outbox: 'id, guardId, createdAt, state' });
  }
}
export const db = new SentinelDB();
