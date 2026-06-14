import { jwtDecode } from 'jwt-decode';
import {
  AuthSession,
  AuthUser,
  JwtPayload,
  LoginCredentials,
  RegisterUserInput,
  StoredUser,
  UserRole,
} from '../types/Auth';
import {
  backendLogin,
  backendRegister,
  backendUsers,
  isBackendUnavailable,
} from './backendApi';

const USERS_STORAGE_KEY = 'online_shop_users';
const SESSION_STORAGE_KEY = 'online_shop_session';
const TOKEN_TTL_SECONDS = 60 * 60 * 8;

const defaultAccounts = [
  {
    name: 'Administrador',
    email: 'admin@onlineshop.com',
    phone: '(11) 99999-0001',
    password: 'Admin@123',
    role: 'ADMIN' as UserRole,
  },
  {
    name: 'Cliente Demo',
    email: 'cliente@onlineshop.com',
    phone: '(11) 99999-0002',
    password: 'Cliente@123',
    role: 'CLIENT' as UserRole,
  },
];

const normalizeEmail = (email: string) => email.trim().toLowerCase();

const toBase64Url = (input: string | Uint8Array) => {
  const bytes = typeof input === 'string' ? new TextEncoder().encode(input) : input;
  let binary = '';
  bytes.forEach(byte => {
    binary += String.fromCharCode(byte);
  });

  return btoa(binary)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
};

const randomId = () => {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
};

const createSalt = () => {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return toBase64Url(bytes);
};

const hashPassword = async (password: string, salt: string) => {
  const payload = new TextEncoder().encode(`${salt}:${password}`);
  const digest = await crypto.subtle.digest('SHA-256', payload);
  return toBase64Url(new Uint8Array(digest));
};

const readStoredUsers = (): StoredUser[] => {
  try {
    const storedUsers = localStorage.getItem(USERS_STORAGE_KEY);
    if (!storedUsers) return [];

    const parsedUsers = JSON.parse(storedUsers);
    return Array.isArray(parsedUsers) ? parsedUsers : [];
  } catch {
    return [];
  }
};

const saveStoredUsers = (users: StoredUser[]) => {
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
};

const sanitizeUser = ({ passwordHash, passwordSalt, ...user }: StoredUser): AuthUser => user;

const buildToken = (user: AuthUser) => {
  const issuedAt = Math.floor(Date.now() / 1000);
  const payload: JwtPayload = {
    sub: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    iat: issuedAt,
    exp: issuedAt + TOKEN_TTL_SECONDS,
  };

  const encodedHeader = toBase64Url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const encodedPayload = toBase64Url(JSON.stringify(payload));
  const signature = toBase64Url(`${encodedHeader}.${encodedPayload}.online-shop-local-auth`);

  return `${encodedHeader}.${encodedPayload}.${signature}`;
};

const persistSession = (session: AuthSession) => {
  localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  localStorage.setItem('token', session.token);
};

const assertValidSession = (session: AuthSession | null): AuthSession | null => {
  if (!session?.token || !session.user) return null;

  try {
    const decoded = jwtDecode<JwtPayload>(session.token);
    const now = Math.floor(Date.now() / 1000);

    if (!decoded.exp || decoded.exp <= now || decoded.sub !== session.user.id) {
      clearSession();
      return null;
    }

    return session;
  } catch {
    clearSession();
    return null;
  }
};

export const ensureDefaultUsers = async () => {
  const users = readStoredUsers();
  let changed = false;

  for (const account of defaultAccounts) {
    const exists = users.some(user => normalizeEmail(user.email) === normalizeEmail(account.email));
    if (exists) continue;

    const passwordSalt = createSalt();
    const passwordHash = await hashPassword(account.password, passwordSalt);

    users.push({
      id: randomId(),
      name: account.name,
      email: normalizeEmail(account.email),
      phone: account.phone,
      role: account.role,
      active: true,
      createdAt: new Date().toISOString(),
      passwordHash,
      passwordSalt,
    });

    changed = true;
  }

  if (changed) {
    saveStoredUsers(users);
  }
};

export const getStoredSession = (): AuthSession | null => {
  try {
    const storedSession = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!storedSession) return null;

    return assertValidSession(JSON.parse(storedSession));
  } catch {
    clearSession();
    return null;
  }
};

export const clearSession = () => {
  localStorage.removeItem(SESSION_STORAGE_KEY);
  localStorage.removeItem('token');
  localStorage.removeItem('authToken');
  localStorage.removeItem('user');
};

export const loginWithCredentials = async ({ email, password }: LoginCredentials): Promise<AuthSession> => {
  try {
    const session = await backendLogin({ email, password });
    persistSession(session);
    return session;
  } catch (error) {
    if (!isBackendUnavailable(error)) {
      throw error;
    }
  }

  await ensureDefaultUsers();

  const users = readStoredUsers();
  const normalizedEmail = normalizeEmail(email);
  const storedUser = users.find(user => normalizeEmail(user.email) === normalizedEmail);

  if (!storedUser) {
    throw new Error('E-mail ou senha invalidos.');
  }

  if (!storedUser.active) {
    throw new Error('Este usuario esta desativado. Fale com um administrador.');
  }

  const passwordHash = await hashPassword(password, storedUser.passwordSalt);
  if (passwordHash !== storedUser.passwordHash) {
    throw new Error('E-mail ou senha invalidos.');
  }

  const user = sanitizeUser(storedUser);
  const session = { user, token: buildToken(user) };
  persistSession(session);

  return session;
};

export const registerUser = async (input: RegisterUserInput): Promise<AuthUser> => {
  try {
    return await backendRegister(input);
  } catch (error) {
    if (!isBackendUnavailable(error)) {
      throw error;
    }
  }

  await ensureDefaultUsers();

  const users = readStoredUsers();
  const normalizedEmail = normalizeEmail(input.email);

  if (users.some(user => normalizeEmail(user.email) === normalizedEmail)) {
    throw new Error('Ja existe uma conta cadastrada com este e-mail.');
  }

  const passwordSalt = createSalt();
  const passwordHash = await hashPassword(input.password, passwordSalt);
  const newUser: StoredUser = {
    id: randomId(),
    name: input.name.trim(),
    email: normalizedEmail,
    phone: input.phone.trim(),
    role: 'CLIENT',
    active: true,
    createdAt: new Date().toISOString(),
    passwordHash,
    passwordSalt,
  };

  saveStoredUsers([newUser, ...users]);
  return sanitizeUser(newUser);
};

export const createRegisteredUser = async (
  input: RegisterUserInput & { role: UserRole; active?: boolean }
): Promise<AuthUser> => {
  try {
    return await backendUsers.create(input);
  } catch (error) {
    if (!isBackendUnavailable(error)) {
      throw error;
    }
  }

  await ensureDefaultUsers();

  const users = readStoredUsers();
  const normalizedEmail = normalizeEmail(input.email);

  if (users.some(user => normalizeEmail(user.email) === normalizedEmail)) {
    throw new Error('Ja existe uma conta cadastrada com este e-mail.');
  }

  const passwordSalt = createSalt();
  const passwordHash = await hashPassword(input.password, passwordSalt);
  const newUser: StoredUser = {
    id: randomId(),
    name: input.name.trim(),
    email: normalizedEmail,
    phone: input.phone.trim(),
    role: input.role,
    active: input.active ?? true,
    createdAt: new Date().toISOString(),
    passwordHash,
    passwordSalt,
  };

  saveStoredUsers([newUser, ...users]);
  return sanitizeUser(newUser);
};

export const getRegisteredUsers = async (): Promise<AuthUser[]> => {
  try {
    return await backendUsers.list();
  } catch (error) {
    if (!isBackendUnavailable(error)) {
      throw error;
    }
  }

  await ensureDefaultUsers();
  return readStoredUsers().map(sanitizeUser);
};

export const updateRegisteredUser = async (
  userId: string,
  updates: Partial<Pick<AuthUser, 'name' | 'email' | 'phone' | 'role' | 'active'>>
): Promise<AuthUser> => {
  try {
    const users = await backendUsers.list();
    const existingUser = users.find(user => user.id === userId);
    if (!existingUser) {
      throw new Error('Usuario nao encontrado.');
    }

    const updatedUser = await backendUsers.update({ ...existingUser, ...updates });
    const currentSession = getStoredSession();
    if (currentSession?.user.id === userId) {
      persistSession({ user: updatedUser, token: currentSession.token });
    }
    return updatedUser;
  } catch (error) {
    if (!isBackendUnavailable(error)) {
      throw error;
    }
  }

  await ensureDefaultUsers();

  const users = readStoredUsers();
  const index = users.findIndex(user => user.id === userId);
  if (index < 0) {
    throw new Error('Usuario nao encontrado.');
  }

  const normalizedEmail = updates.email ? normalizeEmail(updates.email) : users[index].email;
  const emailInUse = users.some(user => user.id !== userId && normalizeEmail(user.email) === normalizedEmail);
  if (emailInUse) {
    throw new Error('Ja existe outro usuario com este e-mail.');
  }

  const nextUsers = [...users];
  nextUsers[index] = {
    ...nextUsers[index],
    ...updates,
    name: updates.name?.trim() || nextUsers[index].name,
    email: normalizedEmail,
    phone: updates.phone?.trim() || nextUsers[index].phone,
  };

  if (nextUsers[index].role !== 'ADMIN') {
    const activeAdmins = nextUsers.filter(user => user.role === 'ADMIN' && user.active);
    if (activeAdmins.length === 0) {
      throw new Error('O sistema precisa manter ao menos um administrador ativo.');
    }
  }

  saveStoredUsers(nextUsers);

  const currentSession = getStoredSession();
  if (currentSession?.user.id === userId) {
    const refreshedUser = sanitizeUser(nextUsers[index]);
    persistSession({ user: refreshedUser, token: buildToken(refreshedUser) });
  }

  return sanitizeUser(nextUsers[index]);
};

export const deleteRegisteredUser = async (userId: string): Promise<void> => {
  try {
    await backendUsers.remove(userId);
    return;
  } catch (error) {
    if (!isBackendUnavailable(error)) {
      throw error;
    }
  }

  await ensureDefaultUsers();

  const users = readStoredUsers();
  const userToDelete = users.find(user => user.id === userId);
  if (!userToDelete) return;

  if (userToDelete.role === 'ADMIN') {
    const remainingAdmins = users.filter(user => user.id !== userId && user.role === 'ADMIN' && user.active);
    if (remainingAdmins.length === 0) {
      throw new Error('Nao e possivel remover o ultimo administrador ativo.');
    }
  }

  saveStoredUsers(users.filter(user => user.id !== userId));
};

export const requestPasswordReset = async (email: string) => {
  await ensureDefaultUsers();

  const exists = readStoredUsers().some(user => normalizeEmail(user.email) === normalizeEmail(email));
  if (!exists) {
    throw new Error('Nenhuma conta foi encontrada com este e-mail.');
  }
};

export const getDefaultCredentials = () => ({
  admin: { email: defaultAccounts[0].email, password: defaultAccounts[0].password },
  client: { email: defaultAccounts[1].email, password: defaultAccounts[1].password },
});
