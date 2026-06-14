import { AuthSession, AuthUser, LoginCredentials, RegisterUserInput, UserRole } from '../types/Auth';
import { Client, ClientStatus } from '../types/Client';
import { Product } from '../types/Product';

const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8080/api';
const REQUEST_TIMEOUT_MS = 2200;

export class BackendUnavailableError extends Error {
  constructor() {
    super('Backend indisponivel.');
    this.name = 'BackendUnavailableError';
  }
}

export class BackendApiError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'BackendApiError';
  }
}

interface ApiErrorBody {
  message?: string;
}

interface ApiUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  active: boolean;
  createdAt: string;
}

interface ApiAuthResponse {
  user: ApiUser;
  token: string;
}

interface ApiClient {
  id: number;
  name: string;
  email: string;
  address: string;
  phone: string;
  status: ClientStatus;
  createdAt: string;
}

interface ApiDashboard {
  totalClients: number;
  newClientsThisMonth: number;
  totalProducts: number;
  salesThisMonth: number;
  monthlyRevenue: number;
  monthlyData: Array<{ month: string; customers: number; sales: number; revenue: number }>;
  latestClients: ApiClient[];
  latestSales: Array<{
    id: number;
    orderCode: string;
    customerName: string;
    saleDate: string;
    items: number;
    total: number;
    status: 'PAID' | 'PROCESSING' | 'SHIPPED';
  }>;
  topProducts: Array<{ id: number; name: string; category: string; sold: number; revenue: number }>;
}

const mapUser = (user: ApiUser): AuthUser => ({
  id: user.id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
  active: user.active,
  createdAt: user.createdAt,
});

const mapClient = (client: ApiClient): Client => ({
  id: client.id,
  name: client.name,
  email: client.email,
  address: client.address || '',
  phone: client.phone,
  status: client.status,
  createdAt: new Date(client.createdAt),
});

const request = async <T>(path: string, options: RequestInit = {}): Promise<T> => {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${API_BASE}${path}`, {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
    });

    if (!response.ok) {
      const body = await response.json().catch(() => ({} as ApiErrorBody));
      throw new BackendApiError(body.message || `Erro da API (${response.status}).`);
    }

    if (response.status === 204) {
      return undefined as T;
    }

    return response.json();
  } catch (error) {
    if (error instanceof BackendApiError) {
      throw error;
    }

    throw new BackendUnavailableError();
  } finally {
    window.clearTimeout(timeout);
  }
};

export const isBackendUnavailable = (error: unknown) => error instanceof BackendUnavailableError;

export const backendLogin = async (credentials: LoginCredentials): Promise<AuthSession> => {
  const response = await request<ApiAuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  });

  return {
    token: response.token,
    user: mapUser(response.user),
  };
};

export const backendRegister = async (input: RegisterUserInput): Promise<AuthUser> => {
  const response = await request<ApiUser>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(input),
  });

  return mapUser(response);
};

export const backendUsers = {
  list: async () => (await request<ApiUser[]>('/users')).map(mapUser),
  create: async (input: RegisterUserInput & { role: UserRole; active?: boolean }) => {
    const response = await request<ApiUser>('/users', {
      method: 'POST',
      body: JSON.stringify({ ...input, active: input.active ?? true }),
    });
    return mapUser(response);
  },
  update: async (user: AuthUser) => {
    const response = await request<ApiUser>(`/users/${user.id}`, {
      method: 'PUT',
      body: JSON.stringify({
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        active: user.active,
      }),
    });
    return mapUser(response);
  },
  remove: async (userId: string) => request<void>(`/users/${userId}`, { method: 'DELETE' }),
};

export const backendClients = {
  list: async () => (await request<ApiClient[]>('/clients')).map(mapClient),
  create: async (client: Omit<Client, 'id' | 'createdAt'>) => mapClient(await request<ApiClient>('/clients', {
    method: 'POST',
    body: JSON.stringify(client),
  })),
  update: async (client: Client) => mapClient(await request<ApiClient>(`/clients/${client.id}`, {
    method: 'PUT',
    body: JSON.stringify({
      name: client.name,
      email: client.email,
      address: client.address,
      phone: client.phone,
      status: client.status,
    }),
  })),
  remove: async (clientId: number) => request<void>(`/clients/${clientId}`, { method: 'DELETE' }),
};

export const backendProducts = {
  list: async () => request<Product[]>('/products'),
  create: async (product: Omit<Product, 'id' | 'rating'>) => request<Product>('/products', {
    method: 'POST',
    body: JSON.stringify(product),
  }),
  update: async (product: Product) => request<Product>(`/products/${product.id}`, {
    method: 'PUT',
    body: JSON.stringify({
      title: product.title,
      price: product.price,
      description: product.description,
      category: product.category,
      image: product.image,
    }),
  }),
  remove: async (productId: number) => request<void>(`/products/${productId}`, { method: 'DELETE' }),
};

export const backendDashboard = async () => request<ApiDashboard>('/reports/dashboard');
