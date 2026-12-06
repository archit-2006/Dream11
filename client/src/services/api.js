const API_BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '');
export const TOKEN_STORAGE_KEY = 'dream11_auth_token';

function authHeaders(extra = {}) {
  let token = '';
  try {
    token = localStorage.getItem(TOKEN_STORAGE_KEY) || '';
  } catch {
    token = '';
  }
  return {
    ...extra,
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export async function loginUser({ email, password }) {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Failed to sign in');
  return data;
}

export async function registerUser({ displayName, email, password }) {
  const res = await fetch(`${API_BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ displayName, email, password }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Failed to create account');
  return data;
}

export async function fetchCurrentUser() {
  const res = await fetch(`${API_BASE}/auth/me`, {
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error('Not authenticated');
  return res.json();
}

export async function fetchUserProfile() {
  const res = await fetch(`${API_BASE}/auth/profile`, {
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error('Failed to load user profile');
  return res.json();
}

export async function updateUserProfile(payload) {
  const res = await fetch(`${API_BASE}/auth/profile`, {
    method: 'PUT',
    headers: authHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Failed to update profile');
  return data;
}

export async function fetchMatches(params = {}) {
  const query = new URLSearchParams(params).toString();
  const url = `${API_BASE}/matches${query ? `?${query}` : ''}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Failed to load matches');
  return res.json();
}

export async function fetchMatchById(id) {
  const res = await fetch(`${API_BASE}/matches/${encodeURIComponent(id)}`);
  if (!res.ok) throw new Error('Failed to load match scoreboard');
  return res.json();
}

export async function generateCommentaryAnimation(matchId, commentaryItem) {
  const res = await fetch(`${API_BASE}/matches/${encodeURIComponent(matchId)}/commentary/animate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(commentaryItem),
  });
  if (!res.ok) throw new Error('Failed to generate event animation');
  return res.json();
}

export async function fetchNews(category = 'All') {
  const query = category && category !== 'All' ? `?category=${encodeURIComponent(category)}` : '';
  const res = await fetch(`${API_BASE}/news${query}`);
  if (!res.ok) throw new Error('Failed to load sports news');
  return res.json();
}

export async function fetchContests(matchId, type = 'all') {
  const params = new URLSearchParams();
  if (matchId) params.set('matchId', matchId);
  if (type && type !== 'all') params.set('type', type);
  const query = params.toString();
  const res = await fetch(`${API_BASE}/contests${query ? `?${query}` : ''}`, {
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error('Failed to load contests');
  return res.json();
}

export async function fetchMatchSquad(matchId) {
  const res = await fetch(`${API_BASE}/contests/squad/${encodeURIComponent(matchId)}`, {
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error('Failed to load match squad');
  return res.json();
}

export async function fetchFantasyTeams(matchId) {
  const query = matchId ? `?matchId=${encodeURIComponent(matchId)}` : '';
  const res = await fetch(`${API_BASE}/contests/teams${query}`, {
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error('Failed to load teams');
  return res.json();
}

export async function createFantasyTeam(payload) {
  const res = await fetch(`${API_BASE}/contests/teams`, {
    method: 'POST',
    headers: authHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Failed to create team');
  return data;
}

export async function updateFantasyTeam(teamId, payload) {
  const res = await fetch(`${API_BASE}/contests/teams/${encodeURIComponent(teamId)}`, {
    method: 'PUT',
    headers: authHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Failed to update team');
  return data;
}

export async function joinFreeContest(contestId, payload) {
  const res = await fetch(`${API_BASE}/contests/${encodeURIComponent(contestId)}/join`, {
    method: 'POST',
    headers: authHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Failed to join contest');
  return data;
}

export async function simulateContestSettle(contestId, payload) {
  const res = await fetch(`${API_BASE}/contests/${encodeURIComponent(contestId)}/simulate-settle`, {
    method: 'POST',
    headers: authHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Failed to settle contest');
  return data;
}

export async function fetchLeaderboard({
  sport = 'Cricket',
  tab = 'ranked',
  code = 'DREAM26',
  page = 1,
  limit = 25,
  tier = 'All',
  search = '',
} = {}) {
  const params = new URLSearchParams({
    sport,
    tab,
    code,
    page: String(page),
    limit: String(limit),
    tier,
  });
  if (search) params.set('search', search);
  const res = await fetch(`${API_BASE}/leaderboard?${params.toString()}`, {
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error('Failed to load leaderboard');
  return res.json();
}

export async function joinFriendLeague(sport, code) {
  const res = await fetch(`${API_BASE}/leaderboard/friends/join`, {
    method: 'POST',
    headers: authHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({ sport, code }),
  });
  if (!res.ok) throw new Error('Failed to join friends league');
  return res.json();
}
