# 🧪 Calendar Testing Guide

## Quick Start

1. **Open browser console** (F12)
2. **Navigate to** `http://localhost:5173/calendar`
3. **Watch the console logs** as you test

---

## Test Scenarios

### ✅ Test 1: Event Creation & Persistence

**Steps:**
1. Click and drag on calendar grid
2. Type "Test Event" in the popup
3. Click "Save event"
4. **Refresh the page**

**Expected Results:**
- ✅ Slot appears immediately after click
- ✅ Popup opens with input field
- ✅ Network tab shows `POST /api/calendar/[id]/event`
- ✅ Event appears after save
- ✅ Event still visible after refresh

**Console Logs to Check:**
```
[DayCalendar] onSave called! currentCalendarId: ...
[calendar API] Making POST request to: /api/calendar/.../event
[calendar API] Response status: 201
[DayCalendar] Event saved successfully: ...
```

---

### ✅ Test 2: Event Editing

**Steps:**
1. Click on an existing event
2. Click the pencil (edit) icon
3. Change the title to "Updated Event"
4. Add description "This is a test"
5. Click "Save changes"
6. **Refresh the page**

**Expected Results:**
- ✅ Edit popup opens with current values
- ✅ Network tab shows `PATCH /api/calendar/[id]/[event_id]`
- ✅ Changes visible immediately
- ✅ Changes persist after refresh

**Console Logs to Check:**
```
[DayCalendar] Updating event: ...
[calendarSlice] createNewEvent thunk called with: ...
```

---

### ✅ Test 3: Event Drag (Move Time)

**Steps:**
1. Click and hold an event
2. Drag it to a different time slot
3. Release mouse
4. **Refresh the page**

**Expected Results:**
- ✅ Event moves smoothly while dragging
- ✅ Network tab shows `PATCH /api/calendar/[id]/[event_id]` after release
- ✅ New time persists after refresh

**Console Logs to Check:**
```
[CalendarEvent] Updating event in backend: ... {start_time: ..., end_time: ...}
```

---

### ✅ Test 4: Event Resize (Change Duration)

**Steps:**
1. Hover over bottom edge of an event
2. Cursor changes to resize cursor
3. Drag down to make event longer
4. Release mouse
5. **Refresh the page**

**Expected Results:**
- ✅ Event height increases while dragging
- ✅ Network tab shows `PATCH` after release
- ✅ New duration persists after refresh

---

### ✅ Test 5: Event Deletion

**Steps:**
1. Click on an event
2. Click the trash (delete) icon
3. Confirm deletion
4. **Refresh the page**

**Expected Results:**
- ✅ Event disappears immediately
- ✅ Network tab shows `DELETE /api/calendar/[id]/[event_id]`
- ✅ Event gone after refresh

---

### ✅ Test 6: Calendar Switching

**Steps:**
1. Look at sidebar "My calendars" section
2. Click on a different calendar
3. Note the events change
4. **Refresh the page**

**Expected Results:**
- ✅ Clicked calendar highlights in blue
- ✅ Events update to show events from that calendar
- ✅ Network tab shows `GET /api/calendar/[new_id]/event`
- ✅ Selection persists after refresh (stays on main calendar)

---

### ✅ Test 7: Week View

**Steps:**
1. Click "Week" view in top bar
2. Create an event in any day
3. Switch to "Day" view
4. Navigate to that day
5. **Refresh the page**

**Expected Results:**
- ✅ Event visible in week view
- ✅ Event visible in day view
- ✅ Event persists after refresh

---

## 🐛 Troubleshooting

### Problem: "currentCalendarId: null" in console

**Cause:** User doesn't have a calendar yet

**Solution:** Check backend - user needs a main calendar created during registration

**Fix:**
```javascript
// Backend should create main calendar when user registers
// Check API/src/backend/controllers/authController.js
```

---

### Problem: Events disappear after refresh

**Cause:** Events not being saved to backend

**Check:**
1. Network tab for POST request
2. Response status (should be 201)
3. Console logs for errors

**Common Issues:**
- Authentication expired (401)
- Invalid calendar ID (404)
- Validation error (400)

**Solution:** Check console for specific error message

---

### Problem: Drag/resize doesn't save

**Cause:** Update request not being sent

**Check:**
1. Does event have `backendId`?
2. Network tab for PATCH request
3. Console logs: `[CalendarEvent] Updating event in backend`

**Solution:** 
- Make sure event was created via backend (not just local)
- Check `event.backendId` is not undefined

---

### Problem: No calendars in sidebar

**Cause:** API request failed or returned empty

**Check:**
1. Network tab: `GET /api/calendar/user`
2. Response body
3. Console: `[calendarSlice] getUserCalendars response`

**Solution:**
- Verify backend is running
- Check user authentication
- Verify user has calendars

---

### Problem: Network requests show 401 Unauthorized

**Cause:** User not authenticated

**Solution:**
1. Navigate to `/` (home page)
2. Log in with valid credentials
3. Navigate back to `/calendar`

---

## 📊 Expected Network Traffic

### On Page Load (First Visit)
```
1. GET /api/calendar/user          → 200 OK
2. GET /api/calendar/[id]/event    → 200 OK
```

### After Creating Event
```
3. POST /api/calendar/[id]/event   → 201 Created
4. GET /api/calendar/[id]/event    → 200 OK (refetch)
```

### After Dragging Event
```
5. PATCH /api/calendar/[id]/[eid]  → 200 OK
```

### After Editing Event
```
6. PATCH /api/calendar/[id]/[eid]  → 200 OK
7. GET /api/calendar/[id]/event    → 200 OK (refetch)
```

### After Deleting Event
```
8. DELETE /api/calendar/[id]/[eid] → 200 OK
```

---

## ✅ Success Criteria

All tests pass if:
- ✅ Events persist after browser refresh
- ✅ All operations show in Network tab
- ✅ No console errors (warnings are OK)
- ✅ Changes reflect immediately in UI
- ✅ Multiple calendars can be switched
- ✅ Both Day and Week views work

---

## 🎯 Performance Checks

### Good Performance Indicators:
- API responses < 500ms
- No visible lag when dragging events
- Smooth transitions between calendars
- No memory leaks (check DevTools Memory tab)

### Red Flags:
- Multiple refetches on same action
- Events flickering
- Drag lag > 100ms
- Growing memory usage

---

## 🔍 Debug Mode

To enable verbose logging, open console and run:

```javascript
// Enable all calendar logs (if needed)
localStorage.setItem('debug', 'calendar:*');

// Reload page
location.reload();
```

All `console.log` statements with `[calendar*]` prefix will show.

---

## 📝 Test Checklist

Print this and check off as you test:

- [ ] Create event
- [ ] Event appears after save
- [ ] Event persists after refresh
- [ ] Edit event title
- [ ] Edit event description  
- [ ] Changes persist after refresh
- [ ] Drag event to new time
- [ ] New time persists after refresh
- [ ] Resize event duration
- [ ] New duration persists after refresh
- [ ] Delete event
- [ ] Event gone after refresh
- [ ] Switch between calendars
- [ ] Events change per calendar
- [ ] Week view shows events
- [ ] Day view shows events
- [ ] No console errors
- [ ] All network requests succeed

---

**If all checks pass: 🎉 Your calendar is fully working!**

If any fail: Check the troubleshooting section above.

