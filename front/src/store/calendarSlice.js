import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import * as calendarAPI from "../apiSevises/calendar";
import { refreshToken } from "../apiSevises/authorization";
import { updateToken, logout, showLoginModal } from "./authSlice";
import { getCookie, CALENDAR_COOKIE_KEYS } from "../utils/cookieUtils";

// Async thunks
export const fetchUserCalendars = createAsyncThunk(
  "calendar/fetchUserCalendars",
  async (_, { rejectWithValue, getState, dispatch }) => {
    console.log("[calendarSlice] fetchUserCalendars thunk called");
    const token = getState().auth.token;
    console.log(
      "[calendarSlice] Using token:",
      token ? "present" : "missing"
    );
    let response = await calendarAPI.getUserCalendars(token);
    console.log("[calendarSlice] getUserCalendars response:", response);

    // If access token is missing/expired, backend returns 403 -> try refresh flow
    if (response.status === 403) {
      console.log(
        "[calendarSlice] fetchUserCalendars got 403, trying to refresh token..."
      );
      try {
        const refreshRes = await refreshToken();
        dispatch(updateToken({ token: refreshRes.token }));
        response = await calendarAPI.getUserCalendars(refreshRes.token);
        console.log(
          "[calendarSlice] fetchUserCalendars retry response:",
          response
        );
      } catch (error) {
        console.error(
          "[calendarSlice] Failed to refresh token while fetching calendars:",
          error
        );
        dispatch(logout());
        dispatch(showLoginModal(true));
        return rejectWithValue("auth_required");
      }
    }

    if (response.success) {
      return response;
    }
    return rejectWithValue(response.message || "Failed to fetch calendars");
  }
);

export const fetchCalendarEvents = createAsyncThunk(
  "calendar/fetchCalendarEvents",
  async (calendarId, { rejectWithValue, getState, dispatch }) => {
    console.log(
      "[calendarSlice] fetchCalendarEvents thunk called with calendarId:",
      calendarId
    );
    const token = getState().auth.token;
    let response = await calendarAPI.getEvents(calendarId, null, token);
    console.log("[calendarSlice] fetchCalendarEvents response:", response);

    if (response.status === 403) {
      console.log(
        "[calendarSlice] fetchCalendarEvents got 403, trying to refresh token..."
      );
      try {
        const refreshRes = await refreshToken();
        dispatch(updateToken({ token: refreshRes.token }));
        response = await calendarAPI.getEvents(
          calendarId,
          null,
          refreshRes.token
        );
        console.log(
          "[calendarSlice] fetchCalendarEvents retry response:",
          response
        );
      } catch (error) {
        console.error(
          "[calendarSlice] Failed to refresh token while fetching events:",
          error
        );
        dispatch(logout());
        dispatch(showLoginModal(true));
        return rejectWithValue("auth_required");
      }
    }

    if (response.success) {
      // Backend returns events in 'calendar' property, not 'events'
      const events = response.calendar || [];
      console.log("[calendarSlice] Extracted events:", events);
      return { calendarId, events };
    }
    return rejectWithValue(response.message || "Failed to fetch events");
  }
);

export const createNewEvent = createAsyncThunk(
  "calendar/createNewEvent",
  async ({ calendarId, eventData }, { rejectWithValue, getState, dispatch }) => {
    console.log("[calendarSlice] createNewEvent thunk called with:", {
      calendarId,
      eventData,
    });
    const token = getState().auth.token;
    let response = await calendarAPI.addEvent(calendarId, eventData, token);
    console.log("[calendarSlice] API response:", response);

    if (response.status === 403) {
      console.log(
        "[calendarSlice] createNewEvent got 403, trying to refresh token..."
      );
      try {
        const refreshRes = await refreshToken();
        dispatch(updateToken({ token: refreshRes.token }));
        response = await calendarAPI.addEvent(
          calendarId,
          eventData,
          refreshRes.token
        );
        console.log(
          "[calendarSlice] createNewEvent retry response:",
          response
        );
      } catch (error) {
        console.error(
          "[calendarSlice] Failed to refresh token while creating event:",
          error
        );
        dispatch(logout());
        dispatch(showLoginModal(true));
        return rejectWithValue("auth_required");
      }
    }

    if (response.success) {
      return { calendarId, event: response.event };
    }
    return rejectWithValue(response.message || "Failed to create event");
  }
);

export const updateExistingEvent = createAsyncThunk(
  "calendar/updateExistingEvent",
  async (
    { calendarId, eventId, updates },
    { rejectWithValue, getState, dispatch }
  ) => {
    const token = getState().auth.token;
    let response = await calendarAPI.updateEvent(
      calendarId,
      eventId,
      updates,
      token
    );

    if (response.status === 403) {
      console.log(
        "[calendarSlice] updateExistingEvent got 403, trying to refresh token..."
      );
      try {
        const refreshRes = await refreshToken();
        dispatch(updateToken({ token: refreshRes.token }));
        response = await calendarAPI.updateEvent(
          calendarId,
          eventId,
          updates,
          refreshRes.token
        );
      } catch (error) {
        console.error(
          "[calendarSlice] Failed to refresh token while updating event:",
          error
        );
        dispatch(logout());
        dispatch(showLoginModal(true));
        return rejectWithValue("auth_required");
      }
    }

    if (response.success) {
      return { calendarId, event: response.event };
    }
    return rejectWithValue(response.message || "Failed to update event");
  }
);

export const removeEvent = createAsyncThunk(
  "calendar/removeEvent",
  async ({ calendarId, eventId }, { rejectWithValue, getState, dispatch }) => {
    const token = getState().auth.token;
    let response = await calendarAPI.deleteEvent(calendarId, eventId, token);

    if (response.status === 403) {
      console.log(
        "[calendarSlice] removeEvent got 403, trying to refresh token..."
      );
      try {
        const refreshRes = await refreshToken();
        dispatch(updateToken({ token: refreshRes.token }));
        response = await calendarAPI.deleteEvent(
          calendarId,
          eventId,
          refreshRes.token
        );
      } catch (error) {
        console.error(
          "[calendarSlice] Failed to refresh token while deleting event:",
          error
        );
        dispatch(logout());
        dispatch(showLoginModal(true));
        return rejectWithValue("auth_required");
      }
    }

    if (response.success) {
      return { calendarId, eventId };
    }
    return rejectWithValue(response.message || "Failed to delete event");
  }
);

export const createNewCalendar = createAsyncThunk(
  "calendar/createNewCalendar",
  async (calendarData, { rejectWithValue, getState, dispatch }) => {
    const token = getState().auth.token;
    console.log(
      "[calendarSlice] createNewCalendar thunk called, token:",
      token ? "present" : "missing"
    );
    let response = await calendarAPI.createCalendar(calendarData, token);
    console.log("[calendarSlice] createCalendar response:", response);

    if (response.status === 403) {
      console.log(
        "[calendarSlice] createNewCalendar got 403, trying to refresh token..."
      );
      console.log(
        "[calendarSlice] Current token state:",
        token ? "had token (expired)" : "no token at all"
      );
      try {
        const refreshRes = await refreshToken();
        console.log(
          "[calendarSlice] Refresh successful, new token received:",
          refreshRes.token ? "YES" : "NO"
        );
        if (!refreshRes.token) {
          throw new Error("Refresh returned no token");
        }
        dispatch(updateToken({ token: refreshRes.token }));
        response = await calendarAPI.createCalendar(
          calendarData,
          refreshRes.token
        );
        console.log(
          "[calendarSlice] createNewCalendar retry response:",
          response
        );
      } catch (error) {
        console.error(
          "[calendarSlice] Failed to refresh token while creating calendar:",
          error
        );
        console.error(
          "[calendarSlice] Error details:",
          error.message,
          error
        );
        dispatch(logout());
        dispatch(showLoginModal(true));
        return rejectWithValue("auth_required");
      }
    } else if (!response.success && response.status !== 403) {
      // If we got a non-403 error, log it but don't try to refresh
      console.warn(
        "[calendarSlice] createNewCalendar got non-403 error:",
        response.status,
        response
      );
    }

    if (response.success) {
      return response.calendar;
    }
    return rejectWithValue(response.message || "Failed to create calendar");
  }
);

export const updateExistingCalendar = createAsyncThunk(
  "calendar/updateExistingCalendar",
  async ({ calendarId, updates }, { rejectWithValue, getState, dispatch }) => {
    const token = getState().auth.token;
    let response = await calendarAPI.updateCalendar(
      calendarId,
      updates,
      token
    );

    if (response.status === 403) {
      console.log(
        "[calendarSlice] updateExistingCalendar got 403, trying to refresh token..."
      );
      try {
        const refreshRes = await refreshToken();
        dispatch(updateToken({ token: refreshRes.token }));
        response = await calendarAPI.updateCalendar(
          calendarId,
          updates,
          refreshRes.token
        );
      } catch (error) {
        console.error(
          "[calendarSlice] Failed to refresh token while updating calendar:",
          error
        );
        dispatch(logout());
        dispatch(showLoginModal(true));
        return rejectWithValue("auth_required");
      }
    }

    if (response.success) {
      // Backend returns updated_fields, not calendar
      return response.updated_fields || response.calendar;
    }
    return rejectWithValue(response.message || "Failed to update calendar");
  }
);

export const removeCalendar = createAsyncThunk(
  "calendar/removeCalendar",
  async (calendarId, { rejectWithValue, getState, dispatch }) => {
    const token = getState().auth.token;
    let response = await calendarAPI.deleteCalendar(calendarId, token);

    if (response.status === 403) {
      console.log(
        "[calendarSlice] removeCalendar got 403, trying to refresh token..."
      );
      try {
        const refreshRes = await refreshToken();
        dispatch(updateToken({ token: refreshRes.token }));
        response = await calendarAPI.deleteCalendar(
          calendarId,
          refreshRes.token
        );
      } catch (error) {
        console.error(
          "[calendarSlice] Failed to refresh token while deleting calendar:",
          error
        );
        dispatch(logout());
        dispatch(showLoginModal(true));
        return rejectWithValue("auth_required");
      }
    }

    if (response.success) {
      return calendarId;
    }
    return rejectWithValue(response.message || "Failed to delete calendar");
  }
);

export const leaveSharedCalendar = createAsyncThunk(
  "calendar/leaveSharedCalendar",
  async (calendarId, { rejectWithValue, getState, dispatch }) => {
    console.log("[calendarSlice] leaveSharedCalendar called with calendarId:", calendarId);
    const token = getState().auth.token;
    let response = await calendarAPI.leaveCalendar(calendarId, token);
    console.log("[calendarSlice] leaveSharedCalendar initial response:", response);

    // If access token is missing/expired, backend returns 403 -> try refresh flow
    if (response.status === 403) {
      console.log(
        "[calendarSlice] leaveSharedCalendar got 403, trying to refresh token..."
      );
      try {
        const refreshRes = await refreshToken();
        dispatch(updateToken({ token: refreshRes.token }));
        response = await calendarAPI.leaveCalendar(
          calendarId,
          refreshRes.token
        );
        console.log("[calendarSlice] leaveSharedCalendar retry response:", response);
      } catch (error) {
        console.error(
          "[calendarSlice] Failed to refresh token while leaving calendar:",
          error
        );
        dispatch(logout());
        dispatch(showLoginModal(true));
        return rejectWithValue("auth_required");
      }
    }

    // Check for success - backend returns { success: true, message: ... } on success
    if (response.success === true) {
      console.log("[calendarSlice] leaveSharedCalendar succeeded");
      return calendarId;
    }
    
    // Handle error cases
    const errorMessage = response.message || "Failed to leave calendar";
    console.error("[calendarSlice] leaveSharedCalendar failed:", errorMessage);
    return rejectWithValue(errorMessage);
  }
);

const initialState = {
  currentCalendarId: null, // Currently selected calendar (for creating events)
  mainCalendarId: null,
  internalCalendars: [], // Owned by user
  externalCalendars: [], // Shared with user
  visibleCalendars: {}, // { [calendarId]: true/false } - which calendars are checked/visible
  events: {}, // { [calendarId]: [events] }
  loading: false,
  error: null,
};

const calendarSlice = createSlice({
  name: "calendar",
  initialState,
  reducers: {
    setCurrentCalendar: (state, action) => {
      state.currentCalendarId = action.payload;
    },
    toggleCalendarVisibility: (state, action) => {
      const calendarId = action.payload;
      state.visibleCalendars[calendarId] = !state.visibleCalendars[calendarId];
      // If this calendar becomes visible and no current calendar is set, set it as current
      if (state.visibleCalendars[calendarId] && !state.currentCalendarId) {
        state.currentCalendarId = calendarId;
      }
    },
    setCalendarVisibility: (state, action) => {
      const { calendarId, visible } = action.payload;
      state.visibleCalendars[calendarId] = visible;
      // If this calendar becomes visible and no current calendar is set, set it as current
      if (visible && !state.currentCalendarId) {
        state.currentCalendarId = calendarId;
      }
    },
    clearCalendarError: (state) => {
      state.error = null;
    },
    addLocalEvent: (state, action) => {
      const { calendarId, event } = action.payload;
      if (!state.events[calendarId]) {
        state.events[calendarId] = [];
      }
      state.events[calendarId].push(event);
    },
    updateLocalEvent: (state, action) => {
      const { calendarId, eventId, updates } = action.payload;
      if (state.events[calendarId]) {
        const eventIndex = state.events[calendarId].findIndex(e => e.id === eventId);
        if (eventIndex !== -1) {
          state.events[calendarId][eventIndex] = {
            ...state.events[calendarId][eventIndex],
            ...updates
          };
        }
      }
    },
    removeLocalEvent: (state, action) => {
      const { calendarId, eventId } = action.payload;
      if (state.events[calendarId]) {
        state.events[calendarId] = state.events[calendarId].filter(e => e.id !== eventId);
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch user calendars
      .addCase(fetchUserCalendars.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUserCalendars.fulfilled, (state, action) => {
        console.log('[calendarSlice] fetchUserCalendars fulfilled, payload:', action.payload);
        state.loading = false;
        state.mainCalendarId = action.payload.main_calendar;
        
        // Normalize calendar objects to use 'id' field (backend might use '_id')
        const normalizedInternal = (action.payload.internal || []).map(cal => ({
          ...cal,
          id: cal.id || cal._id
        }));
        
        // Check if main calendar is in the internal array
        const mainCalendarInList = normalizedInternal.some(cal => 
          (cal.id || cal._id) === action.payload.main_calendar
        );
        
        // If main calendar exists but not in internal array, we need to fetch it
        // For now, if main calendar is not in list, add a placeholder
        if (action.payload.main_calendar && !mainCalendarInList) {
          console.log('[calendarSlice] Main calendar not in internal array, adding placeholder');
          normalizedInternal.push({
            id: action.payload.main_calendar,
            _id: action.payload.main_calendar,
            name: "Main",
            owner_id: action.payload.main_calendar, // Will be replaced when fetched
          });
        }
        
        state.internalCalendars = normalizedInternal;
        state.externalCalendars = (action.payload.external || []).map(cal => ({
          ...cal,
          id: cal.id || cal._id
        }));
        
        console.log('[calendarSlice] Internal calendars after normalization:', state.internalCalendars);
        
        // Initialize visible calendars - all internal calendars are visible by default
        normalizedInternal.forEach(cal => {
          if (state.visibleCalendars[cal.id] === undefined) {
            state.visibleCalendars[cal.id] = true;
          }
        });
        (action.payload.external || []).forEach(cal => {
          const calId = cal.id || cal._id;
          if (state.visibleCalendars[calId] === undefined) {
            state.visibleCalendars[calId] = true;
          }
        });
        
        // Try to restore calendarId from cookies first
        const savedCalendarId = getCookie(CALENDAR_COOKIE_KEYS.CURRENT_CALENDAR_ID);
        const allCalendarIds = [
          ...normalizedInternal.map(cal => cal.id),
          ...(action.payload.external || []).map(cal => cal.id || cal._id)
        ];
        
        // If saved calendarId exists and is in the user's calendars, use it
        if (savedCalendarId && allCalendarIds.includes(savedCalendarId)) {
          console.log('[calendarSlice] Restoring currentCalendarId from cookies:', savedCalendarId);
          state.currentCalendarId = savedCalendarId;
        } else if (!state.currentCalendarId && state.mainCalendarId) {
          // Otherwise, set current calendar to main calendar if not set
          console.log('[calendarSlice] Setting currentCalendarId to main calendar:', state.mainCalendarId);
          state.currentCalendarId = state.mainCalendarId;
        } else {
          console.log('[calendarSlice] currentCalendarId already set or no main calendar:', state.currentCalendarId);
        }
      })
      .addCase(fetchUserCalendars.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Fetch calendar events
      .addCase(fetchCalendarEvents.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCalendarEvents.fulfilled, (state, action) => {
        state.loading = false;
        const { calendarId, events } = action.payload;
        state.events[calendarId] = events;
      })
      .addCase(fetchCalendarEvents.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        // If auth error, clear events for the calendar so they can be refetched
        // The calendarId is in action.meta.arg
        if (action.payload === "auth_required" && action.meta.arg) {
          const calendarId = action.meta.arg;
          delete state.events[calendarId];
        }
      })
      
      // Create new event
      .addCase(createNewEvent.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createNewEvent.fulfilled, (state, action) => {
        state.loading = false;
        const { calendarId, event } = action.payload;
        if (!state.events[calendarId]) {
          state.events[calendarId] = [];
        }
        state.events[calendarId].push(event);
      })
      .addCase(createNewEvent.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Update event
      .addCase(updateExistingEvent.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateExistingEvent.fulfilled, (state, action) => {
        state.loading = false;
        const { calendarId, event } = action.payload;
        if (state.events[calendarId]) {
          const eventIndex = state.events[calendarId].findIndex(e => e.id === event.id);
          if (eventIndex !== -1) {
            state.events[calendarId][eventIndex] = event;
          }
        }
      })
      .addCase(updateExistingEvent.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Remove event
      .addCase(removeEvent.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(removeEvent.fulfilled, (state, action) => {
        state.loading = false;
        const { calendarId, eventId } = action.payload;
        if (state.events[calendarId]) {
          state.events[calendarId] = state.events[calendarId].filter(e => 
            (e.id !== eventId && e._id !== eventId)
          );
        }
      })
      .addCase(removeEvent.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Create new calendar
      .addCase(createNewCalendar.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createNewCalendar.fulfilled, (state, action) => {
        state.loading = false;
        const newCalendar = {
          ...action.payload,
          id: action.payload.id || action.payload._id
        };
        state.internalCalendars.push(newCalendar);
        console.log('[calendarSlice] New calendar added to internal calendars:', newCalendar);
      })
      .addCase(createNewCalendar.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Update calendar
      .addCase(updateExistingCalendar.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateExistingCalendar.fulfilled, (state, action) => {
        state.loading = false;
        const updatedCalendar = {
          ...action.payload,
          id: action.payload.id || action.payload._id
        };
        const calendarId = updatedCalendar.id;
        const internalIndex = state.internalCalendars.findIndex(c => c.id === calendarId || c._id === calendarId);
        if (internalIndex !== -1) {
          state.internalCalendars[internalIndex] = updatedCalendar;
        }
        const externalIndex = state.externalCalendars.findIndex(c => c.id === calendarId || c._id === calendarId);
        if (externalIndex !== -1) {
          state.externalCalendars[externalIndex] = updatedCalendar;
        }
      })
      .addCase(updateExistingCalendar.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Remove calendar
      .addCase(removeCalendar.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(removeCalendar.fulfilled, (state, action) => {
        state.loading = false;
        const calendarId = action.payload;
        state.internalCalendars = state.internalCalendars.filter(c => c.id !== calendarId);
        state.externalCalendars = state.externalCalendars.filter(c => c.id !== calendarId);
        delete state.events[calendarId];
        if (state.currentCalendarId === calendarId) {
          state.currentCalendarId = state.mainCalendarId;
        }
      })
      .addCase(removeCalendar.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      
      // Leave shared calendar
      .addCase(leaveSharedCalendar.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(leaveSharedCalendar.fulfilled, (state, action) => {
        state.loading = false;
        const calendarId = action.payload;
        // Remove from external calendars
        state.externalCalendars = state.externalCalendars.filter(c => c.id !== calendarId);
        delete state.events[calendarId];
        delete state.visibleCalendars[calendarId];
        if (state.currentCalendarId === calendarId) {
          state.currentCalendarId = state.mainCalendarId;
        }
      })
      .addCase(leaveSharedCalendar.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { 
  setCurrentCalendar,
  toggleCalendarVisibility,
  setCalendarVisibility,
  clearCalendarError,
  addLocalEvent,
  updateLocalEvent,
  removeLocalEvent 
} = calendarSlice.actions;

export default calendarSlice.reducer;

