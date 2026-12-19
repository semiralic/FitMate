import { API_URL } from './config';

let token = null;
export const setToken = (t) => { token = t; };

async function request(path, { method = 'GET', body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  let res;
  try {
    res = await fetch(API_URL + path, { method, headers, body: body ? JSON.stringify(body) : undefined });
  } catch {
    throw new Error(`Nema veze sa serverom (${API_URL}). Provjeri da backend radi i da su telefon i računar na istoj mreži.`);
  }
  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const d = data?.detail;
    throw new Error(typeof d === 'string' ? d : 'Provjeri unesene podatke.');
  }
  return data;
}

export const api = {
  register: (b) => request('/auth/register', { method: 'POST', body: b }),
  login: (b) => request('/auth/login', { method: 'POST', body: b }),
  me: () => request('/auth/me'),
  plans: () => request('/plans'),
  subscribe: (plan_id) => request('/memberships/subscribe', { method: 'POST', body: { plan_id } }),
  myMemberships: () => request('/memberships/me'),
  checkin: (code) => request('/checkin', { method: 'POST', body: { code } }),
  checkinStatus: () => request('/checkin/status'),
  crowd: () => request('/crowd'),
  myVisits: () => request('/visits/me'),
  // Faza 4
  gymMap: () => request('/gym/map'),
  exercises: (muscle) => request('/exercises' + (muscle ? `?muscle_group=${encodeURIComponent(muscle)}` : '')),
  exercise: (id) => request(`/exercises/${id}`),
  nutritionProfile: () => request('/nutrition/profile'),
  saveNutritionProfile: (b) => request('/nutrition/profile', { method: 'PUT', body: b }),
  mealPlan: () => request('/nutrition/plan'),
  workouts: () => request('/workouts'),
  createWorkout: (b) => request('/workouts', { method: 'POST', body: b }),
  deleteWorkout: (id) => request(`/workouts/${id}`, { method: 'DELETE' }),
  progress: (exerciseId) => request(`/workouts/progress/${exerciseId}`),
};
