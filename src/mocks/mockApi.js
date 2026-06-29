/**
 * Mock API interceptor for development
 * Intercepts Axios calls and returns mock data
 * Remove this before connecting to real backend
 */
import { mockTickets, mockExtensions, mockUser, mockTemporalStatus, mockHolidays } from './data';

// Simulated delay
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function setupMockApi(apiInstance) {
  if (!import.meta.env.DEV) return; // Only in development

  apiInstance.interceptors.request.use(async (config) => {
    const { url, method, data } = config;

    // Simulate network delay
    await delay(300);

    let mockResponse = null;

    // AUTH
    if (url === '/auth/login' && method === 'post') {
      const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
      const payload = btoa(JSON.stringify({ ...mockUser, exp: Math.floor(Date.now() / 1000) + 86400 }));
      mockResponse = { token: `${header}.${payload}.mock` };
    }

    // TICKETS LIST
    if (url === '/tickets' && method === 'get') {
      let filtered = [...mockTickets];
      const params = config.params || {};
      if (params.status) filtered = filtered.filter((t) => t.status === params.status);
      if (params.priority) filtered = filtered.filter((t) => t.priority === params.priority);
      if (params.department) filtered = filtered.filter((t) => t.department === params.department);
      mockResponse = { tickets: filtered, total: filtered.length };
    }

    // SINGLE TICKET
    const ticketMatch = url?.match(/^\/tickets\/(\w+)$/);
    if (ticketMatch && method === 'get') {
      const ticket = mockTickets.find((t) => t._id === ticketMatch[1]);
      mockResponse = ticket || null;
    }

    // UPDATE TICKET STATUS
    const ticketPatchMatch = url?.match(/^\/tickets\/(\w+)$/);
    if (ticketPatchMatch && method === 'patch') {
      const ticket = mockTickets.find((t) => t._id === ticketPatchMatch[1]);
      if (ticket && data) {
        Object.assign(ticket, JSON.parse(typeof data === 'string' ? data : JSON.stringify(data)));
      }
      mockResponse = ticket;
    }

    // GENERATE REPLY
    const replyGenMatch = url?.match(/^\/tickets\/(\w+)\/generate-reply/);
    if (replyGenMatch && method === 'post') {
      const ticket = mockTickets.find((t) => t._id === replyGenMatch[1]);
      mockResponse = {
        draft: `Hi ${ticket?.clientName?.split(' ')[0] || 'there'},\n\nThank you for reaching out regarding the ${ticket?.extension || 'extension'} issue.\n\nBased on our analysis, this appears to be related to: ${ticket?.aiTriageJson?.root_cause || 'the reported error'}.\n\nHere are the steps to resolve this:\n\n1. Clear your Magento cache (bin/magento cache:clean)\n2. Check the extension configuration under Stores > Configuration\n3. If the issue persists, please share your system.log from var/log/\n\nWe're here to help if you need further assistance.\n\nBest regards,\nMeetanshi Support Team`,
      };
    }

    // SEND REPLY
    const replySendMatch = url?.match(/^\/tickets\/(\w+)\/reply$/);
    if (replySendMatch && method === 'post') {
      mockResponse = { success: true, message: 'Reply sent successfully' };
    }

    // EXTENSIONS
    if (url === '/extensions' && method === 'get') {
      mockResponse = mockExtensions;
    }

    // SUBMIT TICKET
    if (url === '/tickets' && method === 'post') {
      const newToken = `TCK-${6109 + Math.floor(Math.random() * 100)}`;
      mockResponse = { _id: 'new_' + Date.now(), token: newToken, message: 'Ticket created successfully' };
    }

    // TEMPORAL MODE
    if (url === '/admin/temporal-mode' && method === 'get') {
      mockResponse = mockTemporalStatus;
    }
    if (url === '/admin/temporal-mode' && method === 'post') {
      mockResponse = { success: true };
    }

    // HOLIDAYS
    if (url === '/admin/holidays' && method === 'get') {
      mockResponse = mockHolidays;
    }
    if (url === '/admin/holidays' && method === 'post') {
      mockResponse = { success: true };
    }
    const holidayDeleteMatch = url?.match(/^\/admin\/holidays\//);
    if (holidayDeleteMatch && method === 'delete') {
      mockResponse = { success: true };
    }

    // If we have a mock response, reject with a special adapter response
    if (mockResponse !== null) {
      const error = new Error('Mock intercepted');
      error.mockResponse = { data: mockResponse, status: 200 };
      return Promise.reject(error);
    }

    return config;
  });

  // Catch the mock responses and return them as successful responses
  apiInstance.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.mockResponse) {
        return Promise.resolve(error.mockResponse);
      }
      // If it's a network error (no backend), return empty data
      if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
        console.warn('[Mock API] Network error — returning empty response for:', error.config?.url);
        return Promise.resolve({ data: null, status: 200 });
      }
      return Promise.reject(error);
    }
  );

  console.log('🔶 Mock API enabled — all API calls return test data');
}
