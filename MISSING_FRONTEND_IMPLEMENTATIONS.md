# Missing Frontend Implementations

This document lists backend API endpoints that are **NOT yet implemented** in the frontend.

## Summary

- **Auth Endpoints**: 2 missing (invite acceptance endpoints)
- **Calendar Endpoints**: 2 missing (share/unshare calendar)
- **User Endpoints**: 2 missing (search users by email, get calendar users)

---

## 🔐 Auth Endpoints (`/api/auth`)

### ❌ Missing: Accept Calendar Invite
- **Endpoint**: `GET /api/auth/refresh/invite/:invite_token`
- **Backend Controller**: `CalendarController.acceptInvite`
- **Description**: Accepts a calendar invitation via email link. Redirects to home page on success.
- **Status**: Not implemented in frontend
- **Note**: This is typically handled via email link redirect, but frontend should handle the redirect response

### ❌ Missing: Accept Calendar Exclusion
- **Endpoint**: `GET /api/auth/refresh/remove/:invite_token`
- **Backend Controller**: `CalendarController.acceptExclusion`
- **Description**: Accepts removal from a shared calendar via email link. Redirects to home page on success.
- **Status**: Not implemented in frontend
- **Note**: This is typically handled via email link redirect, but frontend should handle the redirect response

### ✅ Partially Implemented: Check Login/Email
- **Endpoints**: 
  - `GET /api/auth/check-login?login=...`
  - `GET /api/auth/check-email?email=...`
- **Status**: Used directly in components (`RegistrationForm.jsx`, `ProfilePage.jsx`) but **NOT in API service file**
- **Recommendation**: Should be added to `front/src/apiSevises/authorization.js` for consistency

---

## 📅 Calendar Endpoints (`/api/calendar`)

### ❌ Missing: Share Calendar
- **Endpoint**: `PUT /api/calendar/share`
- **Backend Controller**: `CalendarController.share_calendar`
- **Request Body**: 
  ```json
  {
    "calendar_id": "string",
    "editors": {
      "user_id_1": "editor",  // or "reader"
      "user_id_2": "editor"
    }
  }
  ```
- **Description**: Shares a calendar with other users. Sends invitation emails automatically.
- **Status**: Not implemented in frontend
- **Required For**: Calendar sharing functionality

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

---

## 👥 User Endpoints (`/api/users`)

### ❌ Missing: Search Users by Email
- **Endpoint**: `GET /api/users?mail=...`
- **Backend Controller**: `UserController.get_all_users`
- **Query Parameter**: `mail` (required, at least 1 character)
- **Description**: Searches for users by email. Returns list of users matching the email pattern.
- **Current Implementation**: `getUsers()` in `front/src/apiSevises/users.js` doesn't use the `mail` query parameter
- **Status**: Not properly implemented (missing query parameter)
- **Required For**: User search functionality (e.g., when sharing calendars)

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
6. **Add check-login/check-email to API service** - Currently used directly in components, should be centralized

---

## 🔍 Notes

- The frontend has most calendar CRUD operations implemented
- Authentication flow is mostly complete (login, register, password reset)
- Calendar sharing UI components may exist but are missing the API integration
- User search functionality exists but doesn't use the correct backend endpoint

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
  // ... error handling
};
```

### Search Users Function
```javascript
// front/src/apiSevises/users.js
export const searchUsers = async (emailQuery, token) => {
  const res = await fetch(`/api/users?mail=${encodeURIComponent(emailQuery)}`, {
    method: "GET",
    headers: getAuthHeaders(token),
    credentials: "include",
  });
  // ... error handling
};
```

### Get Calendar Users Function
```javascript
// front/src/apiSevises/users.js
export const getCalendarUsers = async (calendarId, token) => {
  const res = await fetch(`/api/users/calendar/${calendarId}`, {
    method: "GET",
    headers: getAuthHeaders(token),
    credentials: "include",
  });
  // ... error handling
};
```


