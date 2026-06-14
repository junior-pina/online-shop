const API_BASE = 'https://fakestoreapi.com';

export async function login(username: string, password: string): Promise<{ token: string }> {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Falha no login (${res.status}): ${text || res.statusText}`);
  }

  const data = await res.json();
  if (!data || !data.token) {
    throw new Error('Resposta de login inválida: token ausente');
  }
  return { token: data.token };
}

export interface ApiUser {
  id: number;
  email: string;
  username: string;
  name?: { firstname?: string; lastname?: string };
  address?: {
    city?: string;
    street?: string;
    number?: number;
    zipcode?: string;
    geolocation?: { lat?: string; long?: string };
  };
  phone?: string;
}

export async function fetchUserByUsername(username: string): Promise<{ id: number; name: string; surname: string; email: string } | null> {
  const res = await fetch(`${API_BASE}/users`);
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Falha ao buscar usuários (${res.status}): ${text || res.statusText}`);
  }
  const users: ApiUser[] = await res.json();
  const match = users.find(u => (u.username || '').toLowerCase() === username.toLowerCase());
  if (!match) return null;
  return {
    id: match.id,
    name: match.name?.firstname || 'Usuário',
    surname: match.name?.lastname || '',
    email: match.email || `${username}@example.com`
  };
}

// Lista de usuários (Fake Store API)
export async function fetchUsers(): Promise<ApiUser[]> {
  const res = await fetch(`${API_BASE}/users`);
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Falha ao buscar usuários (${res.status}): ${text || res.statusText}`);
  }
  const users: ApiUser[] = await res.json();
  return users;
}

// Criação de usuário (Fake Store API) — a API aceita POST em /users.
// Como os campos podem variar, tratamos de forma permissiva.
export async function createUser(user: Partial<ApiUser> & { password?: string }): Promise<ApiUser> {
  const res = await fetch(`${API_BASE}/users`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(user)
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Falha ao criar usuário (${res.status}): ${text || res.statusText}`);
  }
  const created: ApiUser = await res.json();
  return created;
}

