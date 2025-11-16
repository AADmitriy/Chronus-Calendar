import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import * as calendarAPI from "../apiSevises/calendar";

// Async thunks
export const fetchUserCalendars = createAsyncThunk(
  "calendar/fetchUserCalendars",
  async (_, { rejectWithValue }) => {
    console.log('[calendarSlice] fetchUserCalendars thunk called');
    const response = await calendarAPI.getUserCalendars();
    console.log('[calendarSlice] getUserCalendars response:', response);
    if (response.success) {
      return response;
    }
    return rejectWithValue(response.message || "Failed to fetch calendars");
  }
);

export const fetchCalendarEvents = createAsyncThunk(
  "calendar/fetchCalendarEvents",
  async (calendarId, { rejectWithValue }) => {
    console.log('[calendarSlice] fetchCalendarEvents thunk called with calendarId:', calendarId);
    const response = await calendarAPI.getEvents(calendarId);
    console.log('[calendarSlice] fetchCalendarEvents response:', response);
    if (response.success) {
      // Backend returns events in 'calendar' property, not 'events'
      const events = response.calendar || [];
      console.log('[calendarSlice] Extracted events:', events);
      return { calendarId, events };
    }
    return rejectWithValue(response.message || "Failed to fetch events");
  }
);

export const createNewEvent = createAsyncThunk(
  "calendar/createNewEvent",
  async ({ calendarId, eventData }, { rejectWithValue }) => {
    console.log('[calendarSlice] createNewEvent thunk called with:', { calendarId, eventData });
    const response = await calendarAPI.addEvent(calendarId, eventData);
    console.log('[calendarSlice] API response:', response);
    if (response.success) {
      return { calendarId, event: response.event };
    }
    return rejectWithValue(response.message || "Failed to create event");
  }
);

export const updateExistingEvent = createAsyncThunk(
  "calendar/updateExistingEvent",
  async ({ calendarId, eventId, updates }, { rejectWithValue }) => {
    const response = await calendarAPI.updateEvent(calendarId, eventId, updates);
    if (response.success) {
      return { calendarId, event: response.event };
    }
    return rejectWithValue(response.message || "Failed to update event");
  }
);

export const removeEvent = createAsyncThunk(
  "calendar/removeEvent",
  async ({ calendarId, eventId }, { rejectWithValue }) => {
    const response = await calendarAPI.deleteEvent(calendarId, eventId);
    if (response.success) {
      return { calendarId, eventId };
    }
    return rejectWithValue(response.message || "Failed to delete event");
  }
);

export const createNewCalendar = createAsyncThunk(
  "calendar/createNewCalendar",
  async (calendarData, { rejectWithValue }) => {
    const response = await calendarAPI.createCalendar(calendarData);
    if (response.success) {
      return response.calendar;
    }
    return rejectWithValue(response.message || "Failed to create calendar");
  }
);

export const updateExistingCalendar = createAsyncThunk(
  "calendar/updateExistingCalendar",
  async ({ calendarId, updates }, { rejectWithValue }) => {
    const response = await calendarAPI.updateCalendar(calendarId, updates);
    if (response.success) {
      return response.calendar;
    }
    return rejectWithValue(response.message || "Failed to update calendar");
  }
);

export const removeCalendar = createAsyncThunk(
  "calendar/removeCalendar",
  async (calendarId, { rejectWithValue }) => {
    const response = await calendarAPI.deleteCalendar(calendarId);
    if (response.success) {
      return calendarId;
    }
    return rejectWithValue(response.message || "Failed to delete calendar");
  }
);

const initialState = {
  currentCalendarId: null, // Currently selected calendar
  mainCalendarId: null,
  internalCalendars: [], // Owned by user
  externalCalendars: [], // Shared with user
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
        state.internalCalendars = action.payload.internal || [];
        state.externalCalendars = action.payload.external || [];
        // Set current calendar to main calendar if not set
        if (!state.currentCalendarId && state.mainCalendarId) {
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
          state.events[calendarId] = state.events[calendarId].filter(e => e.id !== eventId);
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
        state.internalCalendars.push(action.payload);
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
        const updatedCalendar = action.payload;
        const internalIndex = state.internalCalendars.findIndex(c => c.id === updatedCalendar.id);
        if (internalIndex !== -1) {
          state.internalCalendars[internalIndex] = updatedCalendar;
        }
        const externalIndex = state.externalCalendars.findIndex(c => c.id === updatedCalendar.id);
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
      });
  },
});

export const { 
  setCurrentCalendar, 
  clearCalendarError,
  addLocalEvent,
  updateLocalEvent,
  removeLocalEvent 
} = calendarSlice.actions;

export default calendarSlice.reducer;

