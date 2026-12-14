import { db } from './db';
import type { Audit, Cycle, JournalEntry, Punch, VoiceNote } from './model';

type CloudRow = { id: string; owner_id: string; record_type: string; payload: Record<string, unknown>; updated_at: string };

export async function syncGuardData(guardId: string) {
  const { supabase } = await import('./supabase');
  if (!supabase) throw new Error('Ajoutez la clé anon Supabase dans .env.local.');
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) throw new Error('Connectez d’abord ce compte à Supabase. Vérifiez aussi que son utilisateur Auth existe.');
  const ownerId = session.user.id;
  const { data: remoteRows, error: readError } = await supabase.from('sentinel_records').select('id,owner_id,record_type,payload,updated_at').eq('owner_id', ownerId);
  if (readError) throw new Error(readError.message);
  const remote = (remoteRows || []) as CloudRow[];
  const remoteById = new Map(remote.map(row => [row.id, row]));
  const deleted = new Map(remote.filter(row => row.record_type === 'tombstone').map(row => [row.id, String(row.payload.target_type || '')]));
  for (const [recordId, recordType] of deleted) {
    if (recordType === 'punch') await db.punches.delete(recordId);
    if (recordType === 'entry') await db.entries.delete(recordId);
    if (recordType === 'voice_index') await db.voices.delete(recordId);
  }
  for (const row of remote) {
    if (row.record_type === 'tombstone' || deleted.has(row.id)) continue;
    const payload = { ...row.payload, guardId };
    if (row.record_type === 'cycle') { const local=await db.cycles.get(row.id); if(local&&new Date(local.endedAt||local.startAt)>new Date(row.updated_at))continue; await db.cycles.put(payload as unknown as Cycle); }
    if (row.record_type === 'punch') { const local=await db.punches.get(row.id); if(local&&new Date(local.at)>new Date(row.updated_at))continue; await db.punches.put(payload as unknown as Punch); }
    if (row.record_type === 'entry') { const local=await db.entries.get(row.id); if(local&&new Date(local.at)>new Date(row.updated_at))continue; await db.entries.put(payload as unknown as JournalEntry); }
    if (row.record_type === 'voice_index') {
      const local=await db.voices.get(row.id); if(local&&new Date(local.at)>new Date(row.updated_at))continue;
      const path = String(row.payload.storage_path || '');
      if (!path) continue;
      const { data: audio, error } = await supabase.storage.from('sentinel-voices').download(path);
      if (!error && audio) await db.voices.put({ ...payload, id: row.id, guardId, audio } as unknown as VoiceNote);
    }
    if (row.record_type === 'audit') { const local=await db.audit.get(row.id); if(local&&new Date(local.at)>new Date(row.updated_at))continue; await db.audit.put(payload as unknown as Audit); }
  }
  const [localCycles, localPunches, localEntries, localVoices, localAudit] = await Promise.all([
    db.cycles.where('guardId').equals(guardId).toArray(), db.punches.where('guardId').equals(guardId).toArray(),
    db.entries.where('guardId').equals(guardId).toArray(), db.voices.where('guardId').equals(guardId).toArray(),
    db.audit.where('guardId').equals(guardId).toArray()
  ]);
  for (const item of localAudit.filter(row => row.targetType === 'voice_index' && row.targetId)) {
    const old = remoteById.get(item.targetId!);
    const path = String(old?.payload.storage_path || '');
    if (path && old?.record_type === 'voice_index') await supabase.storage.from('sentinel-voices').remove([path]);
  }
  const voiceRows: CloudRow[] = [];
  for (const { audio, ...payload } of localVoices) {
    const ext = payload.mimeType.includes('mp4') ? 'm4a' : 'webm';
    const path = `${ownerId}/${payload.id}.${ext}`;
    const { error } = await supabase.storage.from('sentinel-voices').upload(path, audio, { contentType: payload.mimeType, upsert: true });
    if (error) throw new Error(error.message);
    voiceRows.push({ id: payload.id, owner_id: ownerId, record_type: 'voice_index', payload: { ...payload, storage_path: path } as unknown as Record<string, unknown>, updated_at: payload.at });
  }
  const records: CloudRow[] = [
    ...localCycles.map(payload => ({ id: payload.id, owner_id: ownerId, record_type: 'cycle', payload: payload as unknown as Record<string, unknown>, updated_at: payload.endedAt || payload.startAt })),
    ...localPunches.map(payload => ({ id: payload.id, owner_id: ownerId, record_type: 'punch', payload: payload as unknown as Record<string, unknown>, updated_at: payload.at })),
    ...localEntries.map(payload => ({ id: payload.id, owner_id: ownerId, record_type: 'entry', payload: payload as unknown as Record<string, unknown>, updated_at: payload.at })),
    ...voiceRows,
    ...localAudit.map(payload => ({ id: payload.id, owner_id: ownerId, record_type: 'audit', payload: payload as unknown as Record<string, unknown>, updated_at: payload.at })),
    ...localAudit.filter(payload => payload.targetId && payload.targetType).map(payload => ({ id: payload.targetId!, owner_id: ownerId, record_type: 'tombstone', payload: { target_type: payload.targetType }, updated_at: payload.at }))
  ];
  const pending = records.filter(row => !remoteById.has(row.id) || new Date(row.updated_at) >= new Date(remoteById.get(row.id)!.updated_at));
  if (pending.length) {
    const { error } = await supabase.from('sentinel_records').upsert(pending, { onConflict: 'id' });
    if (error) throw new Error(error.message);
  }
  return { downloaded: remote.length, uploaded: pending.length, voiceAudioSynced: localVoices.length };
}
