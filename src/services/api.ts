/**
 * HackSphere Client API Service Layer
 * Directly interfaces with the full-stack REST backend.
 */

import { 
  Hackathon, 
  TeamListing, 
  UserProfile, 
  SearchFilters, 
  MatchResult, 
  AISummary,
  ApiHealthReport,
  ServiceTestResult,
  ServiceId
} from '../types';

const TOKEN_STORAGE_KEY = 'hacksphere_auth_token';

export function getAuthToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setAuthToken(token: string | null) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {}
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getAuthToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(endpoint, {
    ...options,
    headers,
  });

  const data = await response.json();
  if (!response.ok || data.success === false) {
    const message = data.error?.message || data.message || `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return data;
}

// ==========================================
// AUTHENTICATION APIs
// ==========================================
export const authApi = {
  async register(params: {
    name: string;
    email: string;
    password: string;
    role?: 'USER' | 'ORGANIZER' | 'ADMIN';
    college?: string;
    city?: string;
    bio?: string;
    skills?: string[];
  }) {
    const res = await request<{ success: boolean; data: { token: string; user: any } }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(params),
    });
    if (res.data?.token) {
      setAuthToken(res.data.token);
    }
    return res.data;
  },

  async login(credentials: { email: string; password: string }) {
    const res = await request<{ success: boolean; data: { token: string; user: any } }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    if (res.data?.token) {
      setAuthToken(res.data.token);
    }
    return res.data;
  },

  async logout() {
    try {
      await request('/api/auth/logout', { method: 'POST' });
    } finally {
      setAuthToken(null);
    }
  },

  async getSession() {
    const res = await request<{ success: boolean; data: { authenticated: boolean; user: any } }>('/api/auth/session');
    return res.data;
  },
};

// ==========================================
// USER PROFILE APIs
// ==========================================
export const userApi = {
  async getMe() {
    const res = await request<{ success: boolean; data: any }>('/api/users/me');
    return res.data;
  },

  async updateMe(data: Partial<UserProfile>) {
    const res = await request<{ success: boolean; data: any }>('/api/users/me', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return res.data;
  },

  async searchUsers(query?: string, skill?: string) {
    const params = new URLSearchParams();
    if (query) params.append('q', query);
    if (skill) params.append('skill', skill);
    const res = await request<{ success: boolean; data: any[] }>(`/api/users?${params.toString()}`);
    return res.data;
  },
};

// ==========================================
// HACKATHONS APIs
// ==========================================
export const hackathonApi = {
  async getAll(filters?: Partial<SearchFilters> & { userLat?: number; userLng?: number }) {
    const params = new URLSearchParams();
    if (filters?.query) params.append('q', filters.query);
    if (filters?.city && filters.city !== 'All') params.append('city', filters.city);
    if (filters?.modes && filters.modes.length > 0) params.append('mode', filters.modes.join(','));
    if (filters?.organizerTypes && filters.organizerTypes.length > 0) params.append('organizerType', filters.organizerTypes.join(','));
    if (filters?.technologies && filters.technologies.length > 0) params.append('technology', filters.technologies.join(','));
    if (filters?.eligibility && filters.eligibility.length > 0) params.append('eligibility', filters.eligibility.join(','));
    if (filters?.minPrize && filters.minPrize > 0) params.append('minPrize', filters.minPrize.toString());
    if (filters?.verifiedOnly) params.append('verifiedOnly', 'true');
    if (filters?.sortBy) params.append('sortBy', filters.sortBy);
    if (filters?.radiusKm && filters.radiusKm > 0) params.append('radiusKm', filters.radiusKm.toString());
    if (filters?.userLat !== undefined && filters?.userLng !== undefined) {
      params.append('userLat', filters.userLat.toString());
      params.append('userLng', filters.userLng.toString());
    }

    const res = await request<{ success: boolean; count: number; data: Hackathon[] }>(`/api/hackathons?${params.toString()}`);
    return res.data;
  },

  async getById(idOrSlug: string) {
    const res = await request<{ success: boolean; data: Hackathon & { teams?: TeamListing[] } }>(`/api/hackathons/${idOrSlug}`);
    return res.data;
  },

  async getNearby(lat: number, lng: number, radius = 50) {
    const res = await request<{ success: boolean; count: number; data: Hackathon[] }>(
      `/api/hackathons/nearby?lat=${lat}&lng=${lng}&radius=${radius}`
    );
    return res.data;
  },

  async getRecommended() {
    const res = await request<{ success: boolean; data: Hackathon[] }>('/api/hackathons/recommended');
    return res.data;
  },

  async create(data: any) {
    const res = await request<{ success: boolean; data: Hackathon }>('/api/hackathons', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return res.data;
  },

  async update(id: string, data: any) {
    const res = await request<{ success: boolean; data: Hackathon }>(`/api/hackathons/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return res.data;
  },

  async delete(id: string) {
    const res = await request<{ success: boolean; message: string }>(`/api/hackathons/${id}`, {
      method: 'DELETE',
    });
    return res;
  },

  async recordClick(id: string) {
    try {
      const res = await request<{
        success: boolean;
        clickCount: number;
        registrationUrl: string;
        officialWebsite?: string;
      }>(`/api/hackathons/${id}/registration-click`, {
        method: 'POST',
      });
      return res;
    } catch (e) {
      console.warn('Could not record registration click:', e);
      return null;
    }
  },

  async search(params: {
    q?: string;
    city?: string;
    mode?: string;
    status?: string;
    category?: string;
    technology?: string;
    teamSize?: number;
    minPrize?: number;
    page?: number;
    limit?: number;
    sortBy?: string;
  }) {
    const searchParams = new URLSearchParams();
    if (params.q) searchParams.append('q', params.q);
    if (params.city && params.city !== 'All') searchParams.append('city', params.city);
    if (params.mode && params.mode !== 'All') searchParams.append('mode', params.mode);
    if (params.status && params.status !== 'all') searchParams.append('status', params.status);
    if (params.category && params.category !== 'All') searchParams.append('category', params.category);
    if (params.technology) searchParams.append('technology', params.technology);
    if (params.teamSize) searchParams.append('teamSize', params.teamSize.toString());
    if (params.minPrize) searchParams.append('minPrize', params.minPrize.toString());
    if (params.page) searchParams.append('page', params.page.toString());
    if (params.limit) searchParams.append('limit', params.limit.toString());
    if (params.sortBy) searchParams.append('sortBy', params.sortBy);

    const res = await request<{
      success: boolean;
      count: number;
      total: number;
      page: number;
      limit: number;
      data: Hackathon[];
      hackathons: Hackathon[];
    }>(`/api/hackathons/search?${searchParams.toString()}`);
    return res.data || res.hackathons || [];
  },
};

// ==========================================
// SAVED HACKATHONS
// ==========================================
export const savedApi = {
  async getSaved() {
    const res = await request<{ success: boolean; data: { savedIds: string[]; hackathons: Hackathon[] } }>('/api/saved');
    return res.data;
  },

  async save(hackathonId: string) {
    const res = await request<{ success: boolean; message: string; data: { savedIds: string[] } }>(
      `/api/saved/${hackathonId}`,
      { method: 'POST' }
    );
    return res.data;
  },

  async unsave(hackathonId: string) {
    const res = await request<{ success: boolean; message: string; data: { savedIds: string[] } }>(
      `/api/saved/${hackathonId}`,
      { method: 'DELETE' }
    );
    return res.data;
  },
};

// ==========================================
// TEAMS & INVITATIONS
// ==========================================
export const teamApi = {
  async getAll(hackathonId?: string, role?: string) {
    const params = new URLSearchParams();
    if (hackathonId) params.append('hackathonId', hackathonId);
    if (role) params.append('role', role);
    const res = await request<{ success: boolean; data: TeamListing[]; teams: TeamListing[] }>(`/api/teams?${params.toString()}`);
    return res.data || res.teams;
  },

  async getById(teamId: string) {
    const res = await request<{ success: boolean; data: any }>(`/api/teams/${teamId}`);
    return res.data;
  },

  async create(teamData: {
    hackathonId: string;
    teamName: string;
    description: string;
    maxMembers?: number;
    skillsRequired?: string[];
    lookingForRoles?: string[];
    contactEmail?: string;
  }) {
    const res = await request<{ success: boolean; data: TeamListing; team: TeamListing }>('/api/teams', {
      method: 'POST',
      body: JSON.stringify(teamData),
    });
    return res.data || res.team;
  },

  async join(teamId: string, memberData?: { name?: string; role?: string; userCollege?: string; userAvatar?: string }) {
    const res = await request<{ success: boolean; message: string; data: TeamListing; team: TeamListing }>(
      `/api/teams/${teamId}/join`,
      {
        method: 'POST',
        body: JSON.stringify(memberData || {}),
      }
    );
    return res.data || res.team;
  },

  async invite(teamId: string, email: string, message?: string) {
    const res = await request<{ success: boolean; message: string; data: any }>(`/api/teams/${teamId}/invite`, {
      method: 'POST',
      body: JSON.stringify({ email, message }),
    });
    return res.data;
  },

  async removeMember(teamId: string, userId: string) {
    const res = await request<{ success: boolean; message: string }>(`/api/teams/${teamId}/members/${userId}`, {
      method: 'DELETE',
    });
    return res;
  },

  async getMessages(teamId: string) {
    const res = await request<{
      success: boolean;
      data: { teamId: string; teamName: string; messages: any[]; members: any[]; onlineUsers: any[] };
      messages: any[];
    }>(`/api/teams/${teamId}/messages`);
    return res.data;
  },

  async sendMessage(
    teamId: string,
    params: {
      content: string;
      type?: 'text' | 'code' | 'idea' | 'link';
      codeLanguage?: string;
      senderName?: string;
      senderRole?: string;
      senderAvatar?: string;
    }
  ) {
    const res = await request<{ success: boolean; data: any; message: any }>(`/api/teams/${teamId}/messages`, {
      method: 'POST',
      body: JSON.stringify(params),
    });
    return res.data || res.message;
  },

  async deleteMessage(teamId: string, messageId: string) {
    const res = await request<{ success: boolean; data: any }>(`/api/teams/${teamId}/messages/${messageId}`, {
      method: 'DELETE',
    });
    return res;
  },

  async updateMessage(teamId: string, messageId: string, content: string) {
    const res = await request<{ success: boolean; data: any }>(`/api/teams/${teamId}/messages/${messageId}`, {
      method: 'PATCH',
      body: JSON.stringify({ content }),
    });
    return res.data;
  },

  async getMyTeams() {
    const res = await request<{ success: boolean; data: any[] }>('/api/teams/user/my-teams');
    return res.data || [];
  },
};

// ==========================================
// NOTIFICATIONS
// ==========================================
export const notificationApi = {
  async getAll() {
    const res = await request<{ success: boolean; data: any[]; unreadCount: number }>('/api/notifications');
    return res;
  },

  async markRead(id: string) {
    return request(`/api/notifications/${id}/read`, { method: 'PUT' });
  },

  async markAllRead() {
    return request('/api/notifications/read-all', { method: 'PUT' });
  },
};

// ==========================================
// REPORTS & MODERATION
// ==========================================
export const reportApi = {
  async submit(hackathonId: string, reason: string, description?: string) {
    const res = await request<{ success: boolean; message: string; data: any }>('/api/reports', {
      method: 'POST',
      body: JSON.stringify({ hackathonId, reason, description }),
    });
    return res;
  },
};

// ==========================================
// ADMIN DASHBOARD & DATA IMPORT/EXPORT
// ==========================================
export const adminApi = {
  async getAnalytics() {
    const res = await request<{ success: boolean; data: any }>('/api/admin/analytics');
    return res.data;
  },

  async getHackathons() {
    const res = await request<{ success: boolean; count: number; data: Hackathon[] }>('/api/admin/hackathons');
    return res.data;
  },

  async approveHackathon(id: string) {
    const res = await request<{ success: boolean; message: string; data: Hackathon }>(`/api/admin/hackathons/${id}/approve`, {
      method: 'PUT',
    });
    return res.data;
  },

  async rejectHackathon(id: string, reason?: string) {
    const res = await request<{ success: boolean; message: string; data: Hackathon }>(`/api/admin/hackathons/${id}/reject`, {
      method: 'PUT',
      body: JSON.stringify({ reason }),
    });
    return res.data;
  },

  async toggleVerify(id: string) {
    const res = await request<{ success: boolean; data: Hackathon }>(`/api/admin/hackathons/${id}/verify`, {
      method: 'PUT',
    });
    return res.data;
  },

  async verifyHackathon(id: string, verified: 'Verified' | 'Pending' | 'Unverified', verificationNotes?: string) {
    const res = await request<{ success: boolean; data: Hackathon; message: string }>(`/api/admin/hackathons/${id}/verify`, {
      method: 'PUT',
      body: JSON.stringify({ verified, verificationNotes }),
    });
    return res.data;
  },

  async getSystem() {
    const res = await request<{ success: boolean; data: any }>('/api/admin/system');
    return res.data;
  },

  async createHackathon(data: any) {
    const res = await request<{ success: boolean; data: Hackathon }>('/admin/hackathons/create', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return res.data;
  },

  async getUsers() {
    const res = await request<{ success: boolean; count: number; data: any[] }>('/api/admin/users');
    return res.data;
  },

  async getReports() {
    const res = await request<{ success: boolean; count: number; data: any[] }>('/api/admin/reports');
    return res.data;
  },

  async importCsv(csvText: string) {
    const res = await request<{
      success: boolean;
      message: string;
      data: { insertedCount: number; skippedDuplicates: number; errors: string[] };
    }>('/api/admin/import/csv', {
      method: 'POST',
      body: JSON.stringify({ csvText }),
    });
    return res;
  },

  getExportCsvUrl() {
    return '/api/admin/export/csv';
  },
};

// ==========================================
// AI & GEMINI SERVICES
// ==========================================
export const aiApi = {
  async smartSearch(naturalQuery: string) {
    const res = await request<{ success: boolean; parsed: any; source: string }>('/api/search/smart', {
      method: 'POST',
      body: JSON.stringify({ naturalQuery }),
    });
    return res.parsed;
  },

  async match(params: {
    userProfile?: any;
    naturalGoal?: string;
    skills?: string[];
    city?: string;
    mode?: string;
  }) {
    const res = await request<{ success: boolean; matches: MatchResult[]; source: string }>('/api/ai/match', {
      method: 'POST',
      body: JSON.stringify(params),
    });
    return res;
  },

  async matchHackathons(params: {
    userProfile?: any;
    naturalGoal?: string;
    skills?: string[];
    city?: string;
    mode?: string;
  }) {
    const res = await request<{ success: boolean; matches: MatchResult[]; source: string }>('/api/ai/match', {
      method: 'POST',
      body: JSON.stringify(params),
    });
    return res.matches;
  },

  async generatePitch(params: { hackathonId: string; userSkills: string[]; problemTheme?: string }) {
    const res = await request<{ success: boolean; ideas: any[]; source: string }>('/api/ai/pitch-helper', {
      method: 'POST',
      body: JSON.stringify(params),
    });
    return res;
  },

  async matchTeams(userSkills: string[], userRole?: string, userCity?: string) {
    const res = await request<{ success: boolean; data: Array<{ team: TeamListing; matchScore: number; matchingSkills: string[] }> }>(
      '/api/ai/team-match',
      {
        method: 'POST',
        body: JSON.stringify({ userSkills, userRole, userCity }),
      }
    );
    return res.data;
  },

  async getSummary(hackathonId: string) {
    const res = await request<{ success: boolean; summary: AISummary; source: string }>('/api/ai/summary', {
      method: 'POST',
      body: JSON.stringify({ hackathonId }),
    });
    return res.summary;
  },

  async getPitchIdeas(hackathonId: string, userSkills: string[], problemTheme?: string) {
    const res = await request<{ success: boolean; ideas: any[]; source: string }>('/api/ai/pitch-helper', {
      method: 'POST',
      body: JSON.stringify({ hackathonId, userSkills, problemTheme }),
    });
    return res.ideas;
  },
};

// ==========================================
// STORAGE & FILE UPLOADS
// ==========================================
export const storageApi = {
  async uploadFile(file: File): Promise<{ url: string; fileName: string }> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const base64Data = reader.result as string;
          const res = await request<{ success: boolean; data: { url: string; fileName: string } }>('/api/storage/upload', {
            method: 'POST',
            body: JSON.stringify({
              fileName: file.name,
              fileType: file.type,
              fileData: base64Data,
              fileSize: file.size,
            }),
          });
          resolve(res.data);
        } catch (err) {
          reject(err);
        }
      };
      reader.onerror = (err) => reject(err);
      reader.readAsDataURL(file);
    });
  },
};

// ==========================================
// SYSTEM & HEALTH APIs
// ==========================================
export const systemApi = {
  async getHealth() {
    const res = await request<{
      success: boolean;
      status: string;
      timestamp: string;
      database: any;
      services: any;
    }>('/api/health');
    return res;
  },

  async getDiagnostics() {
    const res = await request<{
      success: boolean;
      data: {
        systemStatus: string;
        timestamp: string;
        uptime: string;
        memory: any;
        components: Array<{
          name: string;
          status: string;
          latencyMs: number;
          details: string;
        }>;
        metrics: any;
      };
    }>('/api/admin/system');
    return res.data;
  },

  async getApiHealth(): Promise<ApiHealthReport> {
    const res = await request<{ success: boolean; data: ApiHealthReport }>('/api/admin/api-health');
    return res.data;
  },

  async pingService(serviceId: ServiceId | string): Promise<ServiceTestResult> {
    const res = await request<{ success: boolean; data: ServiceTestResult }>(`/api/admin/api-health/ping/${serviceId}`, {
      method: 'POST',
    });
    return res.data;
  },

  async testAllServices(): Promise<{ totalLatencyMs: number; results: ServiceTestResult[]; report: ApiHealthReport }> {
    const res = await request<{
      success: boolean;
      totalLatencyMs: number;
      timestamp: string;
      results: ServiceTestResult[];
      report: ApiHealthReport;
    }>('/api/admin/api-health/test-all', {
      method: 'POST',
    });
    return res;
  },
};

export const apiHealthApi = {
  getReport: systemApi.getApiHealth,
  pingService: systemApi.pingService,
  testAll: systemApi.testAllServices,
};

