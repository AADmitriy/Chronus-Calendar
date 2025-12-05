# Missing Frontend Implementations

This document lists backend API endpoints that are **NOT yet implemented** in the frontend.

## Summary

- **Auth Endpoints**: 2 missing (invite acceptance endpoints)
- **Calendar Endpoints**: 2 missing (share/unshare calendar)
- **User Endpoints**: 2 missing (search users by email, get calendar users)

---

## 🔐 Auth Endpoints (`/api/auth`)

### ✅ Fully Implemented
- `POST /api/auth/register` - User registration
- `POST /api/auth/register/confirm` - Email confirmation
- `POST /api/auth/login` - User login
- `GET /api/auth/refresh` - Token refresh
- `POST /api/auth/logout` - User logout
- `POST /api/auth/password-reset` - Request password reset
- `POST /api/auth/password-reset/confirm` - Confirm password reset

### ⚠️ Partially Implemented: Check Login/Email
- **Endpoints**: 
  - `GET /api/auth/check-login?login=...`
  - `GET /api/auth/check-email?email=...`
- **Status**: Used directly in components (`RegistrationForm.jsx`, `ProfilePage.jsx`) but **NOT in API service file**
- **Files**: 
  - `front/src/components/RegistrationForm/RegistrationForm.jsx` (lines 44, 78)
  - `front/src/pages/ProfilePage/ProfilePage.jsx` (line 134)
- **Recommendation**: Should be added to `front/src/apiSevises/authorization.js` for consistency and reusability

### ❌ Missing: Accept Calendar Invite
- **Endpoint**: `GET /api/auth/refresh/invite/:invite_token`
- **Backend Controller**: `CalendarController.acceptInvite`
- **Description**: Accepts a calendar invitation via email link. Redirects to home page on success.
- **Status**: Not implemented in frontend
- **Note**: This is typically handled via email link redirect, but frontend should handle the redirect response and show appropriate success/error messages

### ❌ Missing: Accept Calendar Exclusion
- **Endpoint**: `GET /api/auth/refresh/remove/:invite_token`
- **Backend Controller**: `CalendarController.acceptExclusion`
- **Description**: Accepts removal from a shared calendar via email link. Redirects to home page on success.
- **Status**: Not implemented in frontend
- **Note**: This is typically handled via email link redirect, but frontend should handle the redirect response and show appropriate success/error messages

---

## 📅 Calendar Endpoints (`/api/calendar`)

### ✅ Fully Implemented
- `POST /api/calendar/` - Create calendar ✅
- `GET /api/calendar/:calendar_id/calendar` - Get calendar by ID ✅
- `PATCH /api/calendar/:calendar_id` - Update calendar ✅
- `GET /api/calendar/user` - Get user's calendars ✅
- `DELETE /api/calendar/:calendar_id` - Delete calendar ✅
- `POST /api/calendar/:calendar_id/event` - Create event ✅
- `GET /api/calendar/:calendar_id/event` - Get all events ✅
- `GET /api/calendar/:calendar_id/event?id=:event_id` - Get single event ✅
- `PATCH /api/calendar/:calendar_id/:event_id` - Update event ✅
- `DELETE /api/calendar/:calendar_id/:event_id` - Delete event ✅

### ❌ Missing: Share Calendar
- **Endpoint**: `PUT /api/calendar/share`
- **Backend Controller**: `CalendarController.share_calendar`
- **Request Body**: 
  ```json
  {
    "calendar_id": "string",
    "editors": {
      "user_id_1": true,  // true = editor, false = reader
      "user_id_2": true
    }
  }
  ```
- **Description**: Shares a calendar with other users. Sends invitation emails automatically.
- **Status**: Not implemented in frontend
- **Required For**: Calendar sharing functionality
- **File to Update**: `front/src/apiSevises/calendar.js`

### ❌ Missing: Unshare Calendar
- **Endpoint**: `PUT /api/calendar/unshare`
- **Backend Controller**: `CalendarController.unshare_calendar`
- **Request Body**: 
  ```json
  {
    "calendar_id": "string",
    "editors": {
      "user_id_1": true,  // user IDs to remove
      "user_id_2": true
    }
  }
  ```
- **Description**: Removes users from a shared calendar. Sends exclusion emails automatically.
- **Status**: Not implemented in frontend
- **Required For**: Calendar sharing management
- **File to Update**: `front/src/apiSevises/calendar.js`

---

## 👥 User Endpoints (`/api/users`)

### ✅ Fully Implemented
- `PATCH /api/users` - Update current user ✅
- `GET /api/users/:id` - Get user by ID ✅
- `PATCH /api/users/avatar` - Upload avatar ✅
- `GET /api/upload/:filename` - Get avatar image ✅

### ❌ Missing: Search Users by Email
- **Endpoint**: `GET /api/users?mail=...`
- **Backend Controller**: `UserController.get_all_users`
- **Query Parameter**: `mail` (required, at least 1 character)
- **Description**: Searches for users by email. Returns list of users matching the email pattern (max 5 results).
- **Response Format**:
  ```json
  {
    "success": true,
    "users": [
      {
        "_id": "string",
        "full_name": "string",
        "email": "string",
        "avatar": "string"
      }
    ]
  }
  ```
- **Current Implementation**: `getUsers()` in `front/src/apiSevises/users.js` doesn't use the `mail` query parameter
- **Status**: Not properly implemented (missing query parameter)
- **Required For**: User search functionality (e.g., when sharing calendars)
- **File to Update**: `front/src/apiSevises/users.js`

### ❌ Missing: Get Calendar Users
- **Endpoint**: `GET /api/users/calendar/:calendar_id`
- **Backend Controller**: `UserController.calendarUsers`
- **Description**: Gets all users who have access to a specific calendar (owners, editors, readers).
- **Response Format**:
  ```json
  {
    "success": true,
    "role": "owner|editor|reader",
    "calendar_id": "string",
    "users": [
      {
        "_id": "string",
        "email": "string",
        "full_name": "string",
        "approved": true|false,
        "role": "owner|editor|reader"
      }
    ]
  }
  ```
- **Status**: Not implemented in frontend
- **Required For**: Displaying calendar collaborators, managing permissions
- **File to Update**: `front/src/apiSevises/users.js`

---

## 📝 Implementation Priority

### High Priority
1. **Share Calendar** (`PUT /api/calendar/share`) - Core functionality for calendar collaboration
2. **Unshare Calendar** (`PUT /api/calendar/unshare`) - Core functionality for calendar management
3. **Search Users by Email** (`GET /api/users?mail=...`) - Required for sharing calendars

### Medium Priority
4. **Get Calendar Users** (`GET /api/users/calendar/:calendar_id`) - Useful for displaying calendar collaborators
5. **Accept Invite/Exclusion** - These are handled via email redirects, but frontend should handle the redirect properly

### Low Priority
6. **Add check-login/check-email to API service** - Currently used directly in components, should be centralized for consistency

---

## 🔍 Notes

- The frontend has **all calendar CRUD operations** implemented ✅
- The frontend has **all event CRUD operations** implemented ✅
- Authentication flow is **mostly complete** (login, register, password reset) ✅
- Calendar sharing UI components may exist but are missing the API integration
- User search functionality exists but doesn't use the correct backend endpoint
- The `SearchPage` component uses a different search endpoint (likely for posts/questions, not users)

---

## 📋 Files to Create/Update

### New Files Needed:
- None (can add to existing API service files)

### Files to Update:
1. `front/src/apiSevises/calendar.js` - Add `shareCalendar()` and `unshareCalendar()` functions
2. `front/src/apiSevises/users.js` - Fix `getUsers()` to accept `mail` parameter, add `getCalendarUsers()` function
3. `front/src/apiSevises/authorization.js` - Add `checkLogin()` and `checkEmail()` functions (optional, for consistency)
4. `front/src/store/calendarSlice.js` - Add Redux actions for share/unshare (if using Redux)
5. `front/src/store/userSlice.js` - Add Redux action for calendar users (if using Redux)
6. Frontend routing - Add route handlers for `/api/auth/refresh/invite/:token` and `/api/auth/refresh/remove/:token` redirects

---

## 🎯 Example Implementation Structure

### Share Calendar Function
```javascript
// front/src/apiSevises/calendar.js
export const shareCalendar = async (calendarId, editors, token) => {
  const res = await fetch("/api/calendar/share", {
    method: "PUT",
    headers: getAuthHeaders(token),
    credentials: "include",
    body: JSON.stringify({ calendar_id: calendarId, editors }),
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
```

### Unshare Calendar Function
```javascript
// front/src/apiSevises/calendar.js
export const unshareCalendar = async (calendarId, editors, token) => {
  const res = await fetch("/api/calendar/unshare", {
    method: "PUT",
    headers: getAuthHeaders(token),
    credentials: "include",
    body: JSON.stringify({ calendar_id: calendarId, editors }),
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
```

### Search Users Function
```javascript
// front/src/apiSevises/users.js
export const searchUsersByEmail = async (emailQuery, token) => {
  const headers = {};
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  const res = await fetch(`/api/users?mail=${encodeURIComponent(emailQuery)}`, {
    method: "GET",
    headers,
    credentials: "include",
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
```

### Get Calendar Users Function
```javascript
// front/src/apiSevises/users.js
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
```

### Check Login/Email Functions (Optional)
```javascript
// front/src/apiSevises/authorization.js
export const checkLogin = async (login) => {
  const res = await fetch(`/api/auth/check-login?login=${encodeURIComponent(login)}`);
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

export const checkEmail = async (email) => {
  const res = await fetch(`/api/auth/check-email?email=${encodeURIComponent(email)}`);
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
```

---

## 📊 Implementation Status Summary

| Category | Total Endpoints | Implemented | Missing | Partial |
|----------|----------------|-------------|---------|---------|
| Auth | 10 | 7 | 2 | 1 |
| Calendar | 12 | 10 | 2 | 0 |
| Users | 6 | 4 | 2 | 0 |
| **Total** | **28** | **21** | **6** | **1** |

**Overall Progress: 75% Complete** (21/28 fully implemented)
