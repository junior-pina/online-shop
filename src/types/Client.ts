export type ClientStatus = 'ACTIVATED' | 'DEACTIVATED';

export interface Client {
  id: number;
  name: string;
  email: string;
  createdAt: Date;
  address: string;
  phone: string;
  status: ClientStatus;
}