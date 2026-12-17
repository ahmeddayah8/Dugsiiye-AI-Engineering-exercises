import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { join } from 'node:path';

const dir = join(process.cwd(), '.workflow-data');
export const validId = id => typeof id === 'string' && /^[0-9a-f-]{36}$/.test(id);
const path = (id, kind) => join(dir, id + '.' + kind + '.json');

function read(file) {
  try { return JSON.parse(readFileSync(file, 'utf8')); }
  catch (error) { if (error.code === 'ENOENT') return null; throw error; }
}

export const readRun = id => read(path(id, 'run'));
export function saveRun(id, fields) {
  mkdirSync(dir, { recursive: true });
  const destination = path(id, 'run');
  const temp = destination + '.' + randomUUID();
  writeFileSync(temp, JSON.stringify({ ...readRun(id), ...fields, id }));
  renameSync(temp, destination);
}

export function recordDecision(id, approved) {
  const file = path(id, 'decision');
  try { writeFileSync(file, JSON.stringify({ approved }), { flag: 'wx' }); }
  catch (error) { if (error.code !== 'EEXIST') throw error; }
  return read(file);
}
