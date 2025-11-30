// Calendar API Service
// All endpoints require authentication
//
/**
 * Helper function to get auth headers
 */
const getAuthHeaders = (token) => {
  const headers = { "Content-Type": "application/json" };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
};

/**
 * Helper to safely parse JSON and always include HTTP status
 */
const parseWithStatus = async (res) => {
  const status = res.status;
  try {
    const data = await res.json();
    return { status, ...data };
  } catch (_) {
    const text = await res.text().catch(() => "");
    return {
      status,
      success: res.ok,
      message: text || res.statusText,
    };
  }
};

/**
 * Create a new calendar
 * POST /api/calendar/
 * @param {Object} calendarData - { name: string, description?: string, color?: string }
 * @param {string} token - Access token for authentication
 * @returns {Promise<Object>} { status: number, success: boolean, calendar?: Object, message?: string }
 */
export const createCalendar = async (calendarData, token) => {
  const res = await fetch("/api/calendar/", {
    method: "POST",
    headers: getAuthHeaders(token),
    credentials: "include",
    body: JSON.stringify(calendarData),
  });
  return parseWithStatus(res);
};

/**
 * Get calendar by ID
 * GET /api/calendar/:calendar_id/calendar
 * @param {string} calendarId
 * @param {string} token - Access token for authentication
 * @returns {Promise<Object>} { status: number, success: boolean, calendar?: Object, message?: string }
 */
export const getCalendarById = async (calendarId, token) => {
  const headers = {};
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  const res = await fetch(`/api/calendar/${calendarId}/calendar`, {
    method: "GET",
    headers,
    credentials: "include",
  });
  return parseWithStatus(res);
};

/**
 * Get user's calendars
 * GET /api/calendar/user
 * @param {string} token - Access token for authentication
 * @returns {Promise<Object>} { status: number, success: boolean, main_calendar?: string, internal?: Array, external?: Array, message?: string }
 */
export const getUserCalendars = async (token) => {
  console.log("[calendar API] getUserCalendars called");
  const headers = {};
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  const res = await fetch("/api/calendar/user", {
    method: "GET",
    headers,
    credentials: "include",
  });
  console.log("[calendar API] getUserCalendars response status:", res.status);
  const parsed = await parseWithStatus(res);
  console.log("[calendar API] getUserCalendars parsed body:", parsed);
  return parsed;
};

/**
 * Update calendar
 * PATCH /api/calendar/:calendar_id
 * @param {string} calendarId
 * @param {Object} updates - { name?: string, description?: string, color?: string }
 * @param {string} token - Access token for authentication
 * @returns {Promise<Object>} { status: number, success: boolean, calendar?: Object, message?: string }
 */
export const updateCalendar = async (calendarId, updates, token) => {
  const res = await fetch(`/api/calendar/${calendarId}`, {
    method: "PATCH",
    headers: getAuthHeaders(token),
    credentials: "include",
    body: JSON.stringify(updates),
  });
  return parseWithStatus(res);
};

/**
 * Delete calendar
 * DELETE /api/calendar/:calendar_id
 * @param {string} calendarId
 * @param {string} token - Access token for authentication
 * @returns {Promise<Object>} { status: number, success: boolean, message?: string }
 */
export const deleteCalendar = async (calendarId, token) => {
  const headers = {};
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  const res = await fetch(`/api/calendar/${calendarId}`, {
    method: "DELETE",
    headers,
    credentials: "include",
  });
  return parseWithStatus(res);
};

/**
 * Add event to calendar
 * POST /api/calendar/:calendar_id/event
 * @param {string} calendarId
 * @param {Object} eventData - { title: string, description?: string, start_time: Date, end_time: Date, location?: string }
 * @param {string} token - Access token for authentication
 * @returns {Promise<Object>} { status: number, success: boolean, event?: Object, message?: string }
 */
export const addEvent = async (calendarId, eventData, token) => {
  console.log("[calendar API] addEvent called with:", calendarId, eventData);
  const url = `/api/calendar/${calendarId}/event`;
  console.log("[calendar API] Making POST request to:", url);

  const res = await fetch(url, {
    method: "POST",
    headers: getAuthHeaders(token),
    credentials: "include",
    body: JSON.stringify(eventData),
  });

  console.log("[calendar API] Response status:", res.status);
  const parsed = await parseWithStatus(res);
  console.log("[calendar API] Parsed response body:", parsed);
  return parsed;
};

/**
 * Get events from calendar
 * GET /api/calendar/:calendar_id/event
 * Optional query: ?id=event_id to get a specific event
 * @param {string} calendarId
 * @param {string} [eventId] - Optional specific event ID
 * @param {string} token - Access token for authentication
 * @returns {Promise<Object>} { status: number, success: boolean, calendar?: Array, event?: Object, message?: string }
 * Note: Backend returns events in 'calendar' property, not 'events'
 */
export const getEvents = async (calendarId, eventId = null, token) => {
  console.log(
    "[calendar API] getEvents called with calendarId:",
    calendarId,
    "eventId:",
    eventId
  );
  const url = eventId
    ? `/api/calendar/${calendarId}/event?id=${eventId}`
    : `/api/calendar/${calendarId}/event`;

  console.log("[calendar API] Fetching from:", url);

  const headers = {};
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(url, {
    method: "GET",
    headers,
    credentials: "include",
  });

  console.log("[calendar API] getEvents response status:", res.status);
  const parsed = await parseWithStatus(res);
  console.log("[calendar API] getEvents parsed body:", parsed);
  return parsed;
};

/**
 * Update event
 * PATCH /api/calendar/:calendar_id/:event_id
 * @param {string} calendarId
 * @param {string} eventId
 * @param {Object} updates - { title?: string, description?: string, start_time?: Date, end_time?: Date, location?: string }
 * @param {string} token - Access token for authentication
 * @returns {Promise<Object>} { status: number, success: boolean, event?: Object, message?: string }
 */
export const updateEvent = async (calendarId, eventId, updates, token) => {
  const res = await fetch(`/api/calendar/${calendarId}/${eventId}`, {
    method: "PATCH",
    headers: getAuthHeaders(token),
    credentials: "include",
    body: JSON.stringify(updates),
  });
  return parseWithStatus(res);
};

/**
 * Delete event
 * DELETE /api/calendar/:calendar_id/:event_id
 * @param {string} calendarId
 * @param {string} eventId
 * @param {string} token - Access token for authentication
 * @returns {Promise<Object>} { status: number, success: boolean, message?: string }
 */
export const deleteEvent = async (calendarId, eventId, token) => {
  const headers = {};
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  const res = await fetch(`/api/calendar/${calendarId}/${eventId}`, {
    method: "DELETE",
    headers,
    credentials: "include",
  });
  const parsed = await parseWithStatus(res);

  // Normalize Mongo delete result if present
  if (parsed.acknowledged !== undefined) {
    return {
      status: parsed.status,
      success:
        (parsed.status === 200 && parsed.acknowledged) || parsed.status === 404,
      deletedCount: parsed.deletedCount,
    };
  }

  // Treat 404 as "already deleted" success
  if (parsed.status === 404) {
    return { status: parsed.status, success: true, message: "Event already deleted" };
  }

  return parsed;
};

/**
 * Share calendar with users
 * PUT /api/calendar/share
 * @param {string} calendarId
 * @param {Object} editors - { "user_id": true|false } where true = editor, false = reader
 * @param {string} token - Access token for authentication
 * @returns {Promise<Object>} { status: number, success: boolean, result?: Object, message?: string }
 */
export const shareCalendar = async (calendarId, editors, token) => {
  const res = await fetch("/api/calendar/share", {
    method: "PUT",
    headers: getAuthHeaders(token),
    credentials: "include",
    body: JSON.stringify({
      calendar_id: calendarId,
      editors: editors,
    }),
  });
  return parseWithStatus(res);
};

/**
 * Unshare calendar (remove users)
 * PUT /api/calendar/unshare
 * @param {string} calendarId
 * @param {Object} editors - { "user_id": true } - user IDs to remove
 * @param {string} token - Access token for authentication
 * @returns {Promise<Object>} { status: number, success: boolean, result?: Object, message?: string }
 */
export const unshareCalendar = async (calendarId, editors, token) => {
  const res = await fetch("/api/calendar/unshare", {
    method: "PUT",
    headers: getAuthHeaders(token),
    credentials: "include",
    body: JSON.stringify({
      calendar_id: calendarId,
      editors: editors,
    }),
  });
  return parseWithStatus(res);
};

/**
 * Leave a shared calendar
 * DELETE /api/calendar/:calendar_id/leave
 * @param {string} calendarId
 * @param {string} token - Access token for authentication
 * @returns {Promise<Object>} { status: number, success: boolean, message?: string }
 */
export const leaveCalendar = async (calendarId, token) => {
  console.log("[calendar API] leaveCalendar called with calendarId:", calendarId);
  const headers = { "Content-Type": "application/json" };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  const url = `/api/calendar/${calendarId}/leave`;
  console.log("[calendar API] Making DELETE request to:", url);
  
  const res = await fetch(url, {
    method: "DELETE",
    headers,
    credentials: "include",
  });
  
  console.log("[calendar API] leaveCalendar response status:", res.status);
  const parsed = await parseWithStatus(res);
  console.log("[calendar API] leaveCalendar parsed response:", parsed);
  return parsed;
};

/**
 * Get users involved in a calendar
 * GET /api/users/calendar/:calendar_id
 * @param {string} calendarId
 * @param {string} token - Access token for authentication
 * @returns {Promise<Object>} { status: number, success: boolean, users?: Array, role?: string, message?: string }
 */
export const getCalendarUsers = async (calendarId, token) => {
  const headers = {};
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  const res = await fetch(`/api/users/calendar/${calendarId}`, {
    method: "GET",
    headers,
    credentials: "include",
  });
  return parseWithStatus(res);
};


