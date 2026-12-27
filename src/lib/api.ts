import type {
  AdminOverviewData,
  BootstrapData,
  FaqItem,
  Guest,
  Invitation,
  PricingPlan,
  PublicUser,
  SiteSettings,
  TelegramAuthPayload,
  WeddingGuide,
  WeddingTemplate,
  Wish,
} from '@/types';

const TOKEN_KEY = 'sereymongkol_admin_token';
const USER_TOKEN_KEY = 'sereymongkol_user_token';

export function getAdminToken(): string {
  if (typeof window === 'undefined') return '';
  return localStorage.getItem(TOKEN_KEY) || '';
}

export function setAdminToken(token: string): void {
  if (typeof window === 'undefined') return;
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

export function getUserToken(): string {
  if (typeof window === 'undefined') return '';
  return localStorage.getItem(USER_TOKEN_KEY) || '';
}

export function setUserToken(token: string): void {
  if (typeof window === 'undefined') return;
  if (token) localStorage.setItem(USER_TOKEN_KEY, token);
  else localStorage.removeItem(USER_TOKEN_KEY);
}

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  const adminToken = getAdminToken();
  const userToken = getUserToken();
  if (adminToken && url.startsWith('/api/admin')) {
    headers['x-admin-token'] = adminToken;
  } else if (
    userToken &&
    (url.startsWith('/api/auth') ||
      url.startsWith('/api/invitations') ||
      url.startsWith('/api/guests'))
  ) {
    headers['x-user-token'] = userToken;
  } else if (
    adminToken &&
    !userToken &&
    (url.startsWith('/api/guests') || url.startsWith('/api/invitations'))
  ) {
    headers['x-admin-token'] = adminToken;
  }
  const res = await fetch(url, { ...options, headers, cache: 'no-store' });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  uploadImage: async (file: File): Promise<{ url: string }> => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch('/api/upload', { method: 'POST', body: formData });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error((data as { error?: string }).error || 'Upload failed');
    }
    return data as { url: string };
  },
  uploadAudio: async (file: File): Promise<{ url: string }> => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch('/api/upload', { method: 'POST', body: formData });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error((data as { error?: string }).error || 'Audio upload failed');
    }
    return data as { url: string };
  },
  getBootstrap: () => request<BootstrapData>('/api/bootstrap'),
  getInvitations: () => request<Invitation[]>('/api/invitations'),
  getInvitationBySlug: (slug: string) =>
    request<{ invitation: Invitation; template: WeddingTemplate; settings: SiteSettings }>(
      `/api/invitations/by-slug/${encodeURIComponent(slug)}`
    ),
  createInvitation: (payload: Partial<Invitation>) =>
    request<Invitation>('/api/invitations', { method: 'POST', body: JSON.stringify(payload) }),
  updateInvitation: (id: string, payload: Partial<Invitation>) =>
    request<Invitation>(`/api/invitations/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteInvitation: (id: string) =>
    request<{ ok: boolean }>(`/api/invitations/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  submitRsvp: (slug: string, payload: Partial<Guest>) =>
    request<{ ok: boolean; guest: Guest }>(
      `/api/invitations/by-slug/${encodeURIComponent(slug)}/rsvp`,
      { method: 'POST', body: JSON.stringify(payload) }
    ),
  submitWish: (slug: string, payload: { author: string; message: string }) =>
    request<Wish>(`/api/invitations/by-slug/${encodeURIComponent(slug)}/wishes`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getGuests: (invitationId?: string) =>
    request<Guest[]>(
      invitationId ? `/api/guests?invitationId=${encodeURIComponent(invitationId)}` : '/api/guests'
    ),
  createGuest: (payload: Partial<Guest>) =>
    request<Guest>('/api/guests', { method: 'POST', body: JSON.stringify(payload) }),
  bulkCreateGuests: (payload: { invitationId: string; names: string[]; group: string }) =>
    request<Guest[]>('/api/guests/bulk', { method: 'POST', body: JSON.stringify(payload) }),
  updateGuest: (id: string, payload: Partial<Guest>) =>
    request<Guest>(`/api/guests/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  deleteGuest: (id: string) =>
    request<{ ok: boolean }>(`/api/guests/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // User Auth
  authRegister: (payload: { name: string; phone: string; password: string }) =>
    request<{ token: string; user: PublicUser }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  authLogin: (payload: { phone: string; password: string }) =>
    request<{ token: string; user: PublicUser }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  authTelegram: (payload: TelegramAuthPayload) =>
    request<{ token: string; user: PublicUser }>('/api/auth/telegram', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  authLogout: () => request<{ ok: boolean }>('/api/auth/logout', { method: 'POST' }),
  authMe: () => request<{ user: PublicUser }>('/api/auth/me'),

  // Admin
  adminLogin: (email: string, password: string) =>
    request<{ token: string; admin: { email: string; name: string } }>('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  adminLogout: () => request<{ ok: boolean }>('/api/admin/logout', { method: 'POST' }),
  adminOverview: () => request<AdminOverviewData>('/api/admin/overview'),
  adminUpdateSettings: (payload: Partial<SiteSettings>) =>
    request<SiteSettings>('/api/admin/settings', { method: 'PUT', body: JSON.stringify(payload) }),
  adminChangePassword: (payload: { currentPassword: string; newPassword?: string; newEmail?: string }) =>
    request<{ ok: boolean; email: string }>('/api/admin/change-password', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  adminCreateTemplate: (payload: Partial<WeddingTemplate>) =>
    request<WeddingTemplate>('/api/admin/templates', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  adminUpdateTemplate: (id: string, payload: Partial<WeddingTemplate>) =>
    request<WeddingTemplate>(`/api/admin/templates/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  adminDeleteTemplate: (id: string) =>
    request<{ ok: boolean }>(`/api/admin/templates/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
  adminUpdateInvitation: (id: string, payload: Partial<Invitation>) =>
    request<Invitation>(`/api/admin/invitations/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  adminDeleteInvitation: (id: string) =>
    request<{ ok: boolean }>(`/api/admin/invitations/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
  adminCreatePricing: (payload: Partial<PricingPlan>) =>
    request<PricingPlan>('/api/admin/pricing', { method: 'POST', body: JSON.stringify(payload) }),
  adminUpdatePricing: (id: string, payload: Partial<PricingPlan>) =>
    request<PricingPlan>(`/api/admin/pricing/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  adminDeletePricing: (id: string) =>
    request<{ ok: boolean }>(`/api/admin/pricing/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  adminCreateFaq: (payload: Partial<FaqItem>) =>
    request<FaqItem>('/api/admin/faqs', { method: 'POST', body: JSON.stringify(payload) }),
  adminDeleteFaq: (id: string) =>
    request<{ ok: boolean }>(`/api/admin/faqs/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  adminCreateGuide: (payload: Partial<WeddingGuide>) =>
    request<WeddingGuide>('/api/admin/guides', { method: 'POST', body: JSON.stringify(payload) }),
  adminDeleteGuide: (id: string) =>
    request<{ ok: boolean }>(`/api/admin/guides/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  adminResetDemo: () => request<{ ok: boolean }>('/api/admin/reset-demo', { method: 'POST' }),
  adminClearData: (scope: 'invitations' | 'guests' | 'all_user_data') =>
    request<{ ok: boolean; scope: string }>('/api/admin/clear-data', {
      method: 'POST',
      body: JSON.stringify({ scope }),
    }),
};
