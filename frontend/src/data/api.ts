const BASE_URL = "http://localhost:3000";

// Helper function to handle global requests and automatically inject active JWT Bearer tokens
async function request(endpoint: string, options: RequestInit = {}) {
  const token = localStorage.getItem("access_token");

  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      errorData.error ||
        errorData.message ||
        "Something went wrong with the server execution",
    );
  }

  if (response.status === 204) return null;
  return response.json();
}

export const api = {
  // 1. Identity & Access Management (Auth)
  async login(payload: any) {
    const data = await request("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    if (data.access_token) {
      localStorage.setItem("access_token", data.access_token);
      localStorage.setItem("user_role", data.role || "employee");
    }
    return data;
  },

  async getEmployees() {
    return request("/users");
  },

  async createUser(userPayload: any) {
    return request("/auth/register", {
      method: "POST",
      body: JSON.stringify(userPayload),
    });
  },

  // 2. Task Management Context
  async createTask(taskPayload: any) {
    return request("/tasks", {
      method: "POST",
      body: JSON.stringify(taskPayload),
    });
  },

  async getMyTasks() {
    return request("/tasks/my-tasks");
  },

  // Endpoint #20: Fetch current active employee tracked session task
  async getMyActiveTask() {
    return request("/tasks/my-active");
  },

  // Endpoint #19: Complete task and calculate database tracked execution metrics
  async finishTask(taskId: string) {
    return request(`/tasks/${taskId}/finish`, {
      method: "POST",
    });
  },


  async getNotifications(isRead: boolean = false, limit: number = 20) {
    const readQueryParam = isRead ? "true" : "false";
    return request(`/notifications?is_read=${readQueryParam}&limit=${limit}`);
  },

  // Endpoint #25: Mark single target item record as read in database
  async markNotificationAsRead(id: string | number) {
    return request(`/notifications/${id}/read`, {
      method: "PUT",
    });
  },


  async markAllNotificationsAsRead() {
    return request("/notifications/read-all", {
      method: "PUT",
    });
  },

  async deleteNotification(id: string | number) {
    return request(`/notifications/${id}`, {
      method: "DELETE",
    });
  },

  async createNotification(payload: any) {
    return request("/notifications", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },


  async getEmployeeDashboard() {
    return request("/dashboard/employee");
  },

  async getAdminDashboard() {
    return request("/dashboard/admin");
  },

  async getTeamOverviewReport(date: string) {
    return request(`/reports/team-overview?date=${date}`);
  },

  logout() {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user_role");
  },
};
