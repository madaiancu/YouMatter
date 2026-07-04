const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

interface RequestOptions extends RequestInit {
  timeoutMs?: number;
}

async function request<T>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<T> {
  const token = localStorage.getItem('youmatter_token');
  const { timeoutMs, ...fetchOptions } = options;

  const controller = new AbortController();
  const timeoutId = timeoutMs ? setTimeout(() => controller.abort(), timeoutMs) : undefined;

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...fetchOptions,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...fetchOptions.headers,
      },
    });

    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      const msg =
        (body as { message?: string; error?: string }).message ||
        (body as { message?: string; error?: string }).error ||
        `HTTP error! status: ${response.status}`;
      throw new Error(msg);
    }

    const data = await response.json();

    return 'data' in data ? data.data : data;
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      throw new Error(
        'Cererea a expirat. Analiza BERT poate dura până la 2 minute — așteaptă și reîncearcă.'
      );
    }
    if (err instanceof TypeError && err.message === 'Failed to fetch') {
      throw new Error(
        'Backend-ul nu răspunde. Pornește serverul din folderul backend (npm run dev) și așteaptă mesajul „BERT daemon READY” în consolă.'
      );
    }
    throw err;
  } finally {
    if (timeoutId) clearTimeout(timeoutId);
  }
}

export const authAPI = {
  register: async (userData: {
    email: string;
    password: string;
    name: string;
    role: 'ELEV' | 'CONSILIER' | 'ADMIN';
    gender?: 'BAIAT' | 'FATA';
    age?: number;
    class?: string;
    schoolId?: string;
    schoolName?: string;
    schoolCity?: string;
    function?: string;
    accessCode?: string;
  }) => {
    const response = await request<{ user: any; token?: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });

    if (response.token) {
      localStorage.setItem('youmatter_token', response.token);
    }

    return response;
  },

  login: async (email: string, password: string) => {
    const response = await request<{ user: any; token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    if (response.token) {
      localStorage.setItem('youmatter_token', response.token);
    }

    return response;
  },

  getMe: async () => {
    return request<any>('/auth/me');
  },

  changePassword: async (currentPassword: string, newPassword: string) => {
    return request<any>('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    });
  },

  updateProfile: async (data: {
    name?: string;
    gender?: 'BAIAT' | 'FATA';
    age?: number;
    class?: string;
    function?: string;
  }) => {
    return request<any>('/auth/profile', {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },
};

export const conversationsAPI = {
  create: async (title?: string) => {
    return request<any>('/conversations', {
      method: 'POST',
      body: JSON.stringify({ title }),
    });
  },

  getAll: async () => {
    return request<any[]>('/conversations');
  },

  getById: async (id: string) => {
    return request<any>(`/conversations/${id}`);
  },

  sendMessage: async (content: string, conversationId?: string) => {
    return request<{
      conversation: any;
      userMessage: any;
      aiMessage: any;
    }>('/conversations/message', {
      method: 'POST',
      body: JSON.stringify({ content, conversationId }),
    });
  },

  analyze: async (content?: string, screenshot?: string, conversationId?: string) => {
    return request<{
      bullyingType: string;
      severity: string;
      confidenceScore: number;
      recommendations?: string[];
      conversationId?: string | null;
    }>('/conversations/analyze', {
      method: 'POST',
      body: JSON.stringify({ content, screenshot, conversationId }),
      timeoutMs: 300_000,
    });
  },
};

export const testsAPI = {
  save: async (testData: {
    testType: 'AUTO_EVALUARE' | 'EMPATIE' | 'QUIZ_EDUCATIONAL' | 'PERSONALITATE' | 'REZILIENTA';
    score?: number;
    result?: any;
    answers?: any;
  }) => {
    return request<any>('/tests', {
      method: 'POST',
      body: JSON.stringify(testData),
    });
  },

  getAll: async (testType?: string) => {
    const params = testType ? `?testType=${testType}` : '';
    return request<any[]>(`/tests${params}`);
  },

  getLatest: async (testType: string) => {
    return request<any>(`/tests/latest/${testType}`);
  },

  getStatistics: async () => {
    return request<any>('/tests/statistics');
  },
};

export const moodAPI = {
  save: async (moodData: {
    mood: 'FOARTE_RAU' | 'RAU' | 'NEUTRU' | 'BINE' | 'FOARTE_BINE';
    score: number;
    notes?: string;
    emotions?: string[];
  }) => {
    return request<any>('/mood', {
      method: 'POST',
      body: JSON.stringify(moodData),
    });
  },

  getHistory: async (days?: number) => {
    const params = days ? `?days=${days}` : '';
    return request<any[]>(`/mood${params}`);
  },

  getToday: async () => {
    return request<any>('/mood/today');
  },

  getStatistics: async () => {
    return request<any>('/mood/statistics');
  },
};

export const followUpsAPI = {
  getPending: async () => {
    return request<any[]>('/followups/pending');
  },

  respond: async (id: string, data: {
    response?: string;
    talkedToAdult?: boolean;
    adultType?: string;
    responseType?: 'talked' | 'not_yet' | 'dont_want' | 'feeling_better';
  }) => {
    return request<any>(`/followups/${id}/respond`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },

  getStatistics: async () => {
    return request<any>('/followups/statistics');
  },

  getCounselorCases: async () => {
    return request<any[]>('/followups/counselor-cases');
  },
};

export const notificationsAPI = {
  getAll: async (unreadOnly?: boolean) => {
    const params = unreadOnly ? '?unreadOnly=true' : '';
    return request<any[]>(`/notifications${params}`);
  },

  getUnreadCount: async () => {
    return request<{ unreadCount: number }>('/notifications/unread-count');
  },

  markAsRead: async (id: string) => {
    return request<any>(`/notifications/${id}/read`, {
      method: 'PATCH',
    });
  },

  markAllAsRead: async () => {
    return request<any>('/notifications/read-all', {
      method: 'PATCH',
    });
  },

  delete: async (id: string) => {
    return request<any>(`/notifications/${id}`, {
      method: 'DELETE',
    });
  },
};

export const badgesAPI = {
  getMy: async () => {
    return request<any[]>('/badges');
  },

  getAll: async () => {
    return request<any[]>('/badges/all');
  },

  award: async (badgeType: string) => {
    return request<any>('/badges/award', {
      method: 'POST',
      body: JSON.stringify({ badgeType }),
    });
  },

  getStatistics: async () => {
    return request<any>('/badges/statistics');
  },
};

export const casesAPI = {
  getStatistics: async () => {
    return request<any>('/cases/statistics');
  },

  getClassStats: async () => {
    return request<Array<{
      educationLevel: string;
      totalStudents: number;
      totalCases: number;
      highRisk: number;
      mediumRisk: number;
      lowRisk: number;
    }>>('/cases/by-class');
  },

  getAll: async () => {
    return request<any[]>('/cases');
  },

  getById: async (id: string) => {
    return request<any>(`/cases/${id}`);
  },

  create: async (caseData: {
    title: string;
    description: string;
    bullyingType: string;
    severity: string;
    studentId?: string;
    conversationId?: string;
  }) => {
    return request<any>('/cases', {
      method: 'POST',
      body: JSON.stringify(caseData),
    });
  },

  update: async (id: string, updates: any) => {
    return request<any>(`/cases/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  },
};

export const interventionsAPI = {
  getAll: async (params?: { from?: string; to?: string }) => {
    const query = new URLSearchParams();
    if (params?.from) query.set('from', params.from);
    if (params?.to) query.set('to', params.to);
    const queryString = query.toString();
    return request<any[]>(`/interventions${queryString ? `?${queryString}` : ''}`);
  },

  create: async (data: {
    title: string;
    className?: string;
    interventionType: 'discutie' | 'preventie' | 'monitorizare' | 'parinti';
    scheduledFor: string;
    durationMinutes?: number;
    description?: string;
  }) => {
    return request<any>('/interventions', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  update: async (id: string, data: Record<string, any>) => {
    return request<any>(`/interventions/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },

  delete: async (id: string) => {
    return request<any>(`/interventions/${id}`, {
      method: 'DELETE',
    });
  },
};
