// Calendar API Service
// All endpoints require authentication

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
 * Create a new calendar
 * POST /api/calendar/
 * @param {Object} calendarData - { name: string, description?: string, color?: string }
 * @param {string} token - Access token for authentication
 * @returns {Promise<Object>} { success: boolean, calendar?: Object, message?: string }
 */
export const createCalendar = async (calendarData, token) => {
  const res = await fetch("/api/calendar/", {
    method: "POST",
    headers: getAuthHeaders(token),
    credentials: "include",
    body: JSON.stringify(calendarData),
  });
  try {
    if (res.ok || res.status === 400) {
      return await res.json();
    }
    const text = await res.text().catch(() => "");
    return { success: false, message: text || res.statusText };
  } catch (_) {
    const text = await res.text().catch(() => "");
    return { success: false, message: text || res.statusText };
  }
};

/**
 * Get calendar by ID
 * GET /api/calendar/:calendar_id/calendar
 * @param {string} calendarId
 * @param {string} token - Access token for authentication
 * @returns {Promise<Object>} { success: boolean, calendar?: Object, message?: string }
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
  try {
    if (res.ok || res.status === 404 || res.status === 403) {
      return await res.json();
    }
    const text = await res.text().catch(() => "");
    return { success: false, message: text || res.statusText };
  } catch (_) {
    const text = await res.text().catch(() => "");
    return { success: false, message: text || res.statusText };
  }
};

/**
 * Get user's calendars
 * GET /api/calendar/user
 * @param {string} token - Access token for authentication
 * @returns {Promise<Object>} { success: boolean, main_calendar?: string, internal?: Array, external?: Array, message?: string }
 */
export const getUserCalendars = async (token) => {
  console.log('[calendar API] getUserCalendars called');
  const headers = {};
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  const res = await fetch("/api/calendar/user", {
    method: "GET",
    headers,
    credentials: "include",
  });
  console.log('[calendar API] getUserCalendars response status:', res.status);
  try {
    if (res.ok || res.status === 404) {
      const json = await res.json();
      console.log('[calendar API] getUserCalendars response body:', json);
      return json;
    }
    const text = await res.text().catch(() => "");
    console.log('[calendar API] getUserCalendars error:', text);
    return { success: false, message: text || res.statusText };
  } catch (err) {
    console.error('[calendar API] getUserCalendars exception:', err);
    const text = await res.text().catch(() => "");
    return { success: false, message: text || res.statusText };
  }
};

/**
 * Update calendar
 * PATCH /api/calendar/:calendar_id
 * @param {string} calendarId
 * @param {Object} updates - { name?: string, description?: string, color?: string }
 * @param {string} token - Access token for authentication
 * @returns {Promise<Object>} { success: boolean, calendar?: Object, message?: string }
 */
export const updateCalendar = async (calendarId, updates, token) => {
  const res = await fetch(`/api/calendar/${calendarId}`, {
    method: "PATCH",
    headers: getAuthHeaders(token),
    credentials: "include",
    body: JSON.stringify(updates),
  });
  try {
    if (res.ok || res.status === 400 || res.status === 403) {
      return await res.json();
    }
    const text = await res.text().catch(() => "");
    return { success: false, message: text || res.statusText };
  } catch (_) {
    const text = await res.text().catch(() => "");
    return { success: false, message: text || res.statusText };
  }
};

/**
 * Delete calendar
 * DELETE /api/calendar/:calendar_id
 * @param {string} calendarId
 * @param {string} token - Access token for authentication
 * @returns {Promise<Object>} { success: boolean, message?: string }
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
  try {
    if (res.ok || res.status === 400 || res.status === 403) {
      return await res.json();
    }
    const text = await res.text().catch(() => "");
    return { success: false, message: text || res.statusText };
  } catch (_) {
    const text = await res.text().catch(() => "");
    return { success: false, message: text || res.statusText };
  }
};

/**
 * Add event to calendar
 * POST /api/calendar/:calendar_id/event
 * @param {string} calendarId
 * @param {Object} eventData - { title: string, description?: string, start_time: Date, end_time: Date, location?: string }
 * @param {string} token - Access token for authentication
 * @returns {Promise<Object>} { success: boolean, event?: Object, message?: string }
 */
export const addEvent = async (calendarId, eventData, token) => {
  console.log('[calendar API] addEvent called with:', calendarId, eventData);
  const url = `/api/calendar/${calendarId}/event`;
  console.log('[calendar API] Making POST request to:', url);
  
  const res = await fetch(url, {
    method: "POST",
    headers: getAuthHeaders(token),
    credentials: "include",
    body: JSON.stringify(eventData),
  });
  
  console.log('[calendar API] Response status:', res.status);
  
  try {
    if (res.ok || res.status === 400 || res.status === 403) {
      const json = await res.json();
      console.log('[calendar API] Response body:', json);
      return json;
    }
    const text = await res.text().catch(() => "");
    console.log('[calendar API] Error response:', text);
    return { success: false, message: text || res.statusText };
  } catch (err) {
    console.error('[calendar API] Exception:', err);
    const text = await res.text().catch(() => "");
    return { success: false, message: text || res.statusText };
  }
};

/**
 * Get events from calendar
 * GET /api/calendar/:calendar_id/event
 * Optional query: ?id=event_id to get a specific event
 * @param {string} calendarId
 * @param {string} [eventId] - Optional specific event ID
 * @param {string} token - Access token for authentication
 * @returns {Promise<Object>} { success: boolean, calendar?: Array, event?: Object, message?: string }
 * Note: Backend returns events in 'calendar' property, not 'events'
 */
export const getEvents = async (calendarId, eventId = null, token) => {
  console.log('[calendar API] getEvents called with calendarId:', calendarId, 'eventId:', eventId);
  const url = eventId 
    ? `/api/calendar/${calendarId}/event?id=${eventId}`
    : `/api/calendar/${calendarId}/event`;
  
  console.log('[calendar API] Fetching from:', url);
  
  const headers = {};
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  
  const res = await fetch(url, {
    method: "GET",
    headers,
    credentials: "include",
  });
  
  console.log('[calendar API] getEvents response status:', res.status);
  
  try {
    if (res.ok || res.status === 404 || res.status === 403) {
      const json = await res.json();
      console.log('[calendar API] getEvents response body:', json);
      return json;
    }
    const text = await res.text().catch(() => "");
    console.log('[calendar API] getEvents error:', text);
    return { success: false, message: text || res.statusText };
  } catch (err) {
    console.error('[calendar API] getEvents exception:', err);
    const text = await res.text().catch(() => "");
    return { success: false, message: text || res.statusText };
  }
};

/**
 * Update event
 * PATCH /api/calendar/:calendar_id/:event_id
 * @param {string} calendarId
 * @param {string} eventId
 * @param {Object} updates - { title?: string, description?: string, start_time?: Date, end_time?: Date, location?: string }
 * @param {string} token - Access token for authentication
 * @returns {Promise<Object>} { success: boolean, event?: Object, message?: string }
 */
export const updateEvent = async (calendarId, eventId, updates, token) => {
  const res = await fetch(`/api/calendar/${calendarId}/${eventId}`, {
    method: "PATCH",
    headers: getAuthHeaders(token),
    credentials: "include",
    body: JSON.stringify(updates),
  });
  try {
    if (res.ok || res.status === 400 || res.status === 403 || res.status === 404) {
      return await res.json();
    }
    const text = await res.text().catch(() => "");
    return { success: false, message: text || res.statusText };
  } catch (_) {
    const text = await res.text().catch(() => "");
    return { success: false, message: text || res.statusText };
  }
};

/**
 * Delete event
 * DELETE /api/calendar/:calendar_id/:event_id
 * @param {string} calendarId
 * @param {string} eventId
 * @param {string} token - Access token for authentication
 * @returns {Promise<Object>} { success: boolean, message?: string }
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
  try {
    if (res.ok || res.status === 403 || res.status === 404) {
      const data = await res.json();
      // Backend returns MongoDB result object { acknowledged: true, deletedCount: 1 }
      // Normalize it to { success: true } format
      // A 200 status means the deletion was processed successfully (even if deletedCount is 0)
      // A 404 status means the event was already deleted, which is also a success case
      if (data.acknowledged !== undefined) {
        return { 
          success: (res.status === 200 && data.acknowledged) || res.status === 404,
          deletedCount: data.deletedCount 
        };
      }
      // Handle 404 as success (event already deleted)
      if (res.status === 404) {
        return { success: true, message: "Event already deleted" };
      }
      // If it already has success field, return as is
      return data;
    }
    const text = await res.text().catch(() => "");
    return { success: false, message: text || res.statusText };
  } catch (_) {
    const text = await res.text().catch(() => "");
    return { success: false, message: text || res.statusText };
  }
};

