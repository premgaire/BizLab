/**
 * Anonymous research ID shared by the Research Pulse and SimLab: a random UUID made in the browser
 * and kept in localStorage as `bizlab_respondent_id`. It identifies no one; it only joins answers
 * from different visits. Without storage, the ID lasts for the visit.
 */
export const RID_KEY = 'bizlab_respondent_id';
let memory = '';

export function uuid(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  return '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) =>
    (Number(c) ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (Number(c) / 4)))).toString(16),
  );
}

export function respondentId(): string {
  let id = memory;
  try {
    id = localStorage.getItem(RID_KEY) || id;
  } catch {
    /* storage unavailable */
  }
  if (!id) {
    id = uuid();
    try {
      localStorage.setItem(RID_KEY, id);
    } catch {
      /* storage unavailable: keep it for this visit */
    }
  }
  memory = id;
  return id;
}
