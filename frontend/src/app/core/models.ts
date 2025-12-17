export interface AuthResponse {
  token: string;
  role: string;
  userId: number;
  fullName: string;
}

export interface UserSession extends AuthResponse {
  email: string;
}

export interface EventItem {
  id: number;
  title: string;
  description: string;
  type?: string;
  location?: string;
  startDate?: string;
  endDate?: string;
  maxParticipants?: number;
  imageUrl?: string;
  documentUrl?: string;
  organizerId?: number;
  currentParticipants?: number;
}

export type EventPayload = Omit<EventItem, 'id' | 'organizerId' | 'currentParticipants'>;

export interface DashboardStats {
  totalEvents: number;
  totalParticipants: number;
  upcomingEvents: number;
  pastEvents: number;
}

export interface UserResponse {
  id: number;
  email: string;
  fullName: string;
  role: string;
}

export interface Registration {
  id: number;
  eventId: number;
  userId: number;
  user?: UserResponse;
  registeredAt: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
}

export interface NotificationItem {
  id: number;
  userId: number;
  title: string;
  message: string;
  readFlag: boolean;
  createdAt: string;
}
