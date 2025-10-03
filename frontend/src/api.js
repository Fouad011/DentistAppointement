const API = import.meta.env.VITE_API_URL || '';

export async function listAppointments({ date, q, CNI } = {}) {
  const url = new URL(`${API}/api/appointments`);
  if (date) url.searchParams.set('date', date);
  if (q) url.searchParams.set('q', q);
  if (CNI) url.searchParams.set('CNI', CNI);
  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to load');
  return res.json();
}

export async function createAppointment(payload) {
  const res = await fetch(`${API}/api/appointments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Create failed');
  }
  return res.json();
}

export async function deleteAppointment(id) {
  const res = await fetch(`${API}/api/appointments/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Delete failed');
  return res.json();
}

export async function updateAppointment(id, payload) {
  const res = await fetch(`${API}/api/appointments/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('Update failed');
  return res.json();
}
