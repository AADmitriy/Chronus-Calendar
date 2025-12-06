# Theme System Implementation Guide

## Overview
The entire site now supports both **Dark** and **Light** themes with smooth transitions!

## How It Works

### Theme Variables (in `index.css`)
All colors are now controlled by CSS variables that automatically change based on theme:

```css
:root {
    /* Dark theme (default) */
    --bg-primary: #1a2332;
    --bg-secondary: #243447;
    --bg-tertiary: #2d4a6f;
    --text-primary: #e8f0f7;
    --text-secondary: #b8d0e8;
    --text-tertiary: #8a9eb3;
    --border-color: #3d5a7f;
    --accent-color: #4a9eff;
    --accent-hover: #6bb3ff;
    --shadow-color: rgba(0, 0, 0, 0.3);
}

:root:not(.dark) {
    /* Light theme */
    --bg-primary: #f8fafc;
    --bg-secondary: #ffffff;
    --bg-tertiary: #e0e7ff;
    --text-primary: #1e293b;
    --text-secondary: #475569;
    --text-tertiary: #64748b;
    --border-color: #cbd5e1;
    --accent-color: #3b82f6;
    --accent-hover: #2563eb;
    --shadow-color: rgba(0, 0, 0, 0.1);
}
```

### Theme Toggle
- Located in the **Header** next to user profile
- Click the toggle to switch between themes
- Theme preference is saved to `localStorage`
- Persists across browser sessions

### Redux State Management
- Theme state managed by `themeSlice.js`
- Actions: `toggleTheme()` and `setTheme(theme)`
- Automatically applies `.dark` class to `<html>` element

### Updated Components (56+ CSS files converted!)

#### ✅ Core Components
- Header, Footer, ThemeToggle
- All Popups (Authorization, Event Creation/Edit, Calendar Creation, Share Calendar)
- Toast notifications

#### ✅ Pages
- Home, Profile, Landing, Registration, Password Recovery

#### ✅ Forms & Inputs
- Registration Form, Password Reset Forms
- All input fields support theme colors

#### ✅ Lists & Items
- Posts List, Comments List, Categories List
- Question items, Post items

#### ✅ Navigation
- Slide Menu, Buttons, Pagination

#### ⏳ Calendar Components (Partially Done)
Many calendar components work automatically through inherited variables.
Additional calendar-specific files can be updated following the same pattern.

## Adding Theme Support to New Components

### Step 1: Replace hardcoded colors with variables

**Before:**
```css
.myComponent {
    background: #1a2332;
    color: #e8f0f7;
    border: 1px solid #3d5a7f;
}
```

**After:**
```css
.myComponent {
    background: var(--bg-primary);
    color: var(--text-primary);
    border: 1px solid var(--border-color);
    transition: background 0.3s ease, color 0.3s ease, border-color 0.3s ease;
}
```

### Step 2: Use the right variable for each purpose

| Purpose | Variable | Dark Example | Light Example |
|---------|----------|--------------|---------------|
| Main background | `--bg-primary` | #1a2332 | #f8fafc |
| Card/section background | `--bg-secondary` | #243447 | #ffffff |
| Hover/accent background | `--bg-tertiary` | #2d4a6f | #e0e7ff |
| Main text | `--text-primary` | #e8f0f7 | #1e293b |
| Secondary text | `--text-secondary` | #b8d0e8 | #475569 |
| Muted text | `--text-tertiary` | #8a9eb3 | #64748b |
| Borders | `--border-color` | #3d5a7f | #cbd5e1 |
| Primary buttons/links | `--accent-color` | #4a9eff | #3b82f6 |
| Hover state | `--accent-hover` | #6bb3ff | #2563eb |
| Shadows | `--shadow-color` | rgba(0,0,0,0.3) | rgba(0,0,0,0.1) |

### Step 3: Add smooth transitions (optional but recommended)
```css
.myComponent {
    transition: background 0.3s ease, color 0.3s ease, border-color 0.3s ease;
}
```

## Testing Themes

1. Click the theme toggle in the header
2. Verify all components change colors smoothly
3. Check that text remains readable in both themes
4. Ensure borders and shadows are visible but subtle

## Browser Support
- Modern browsers (Chrome, Firefox, Safari, Edge)
- CSS Variables (full support)
- LocalStorage (for persistence)

## Future Enhancements
- Add more color schemes (e.g., "Auto" based on system preference)
- Add custom theme colors
- Add theme-specific illustrations/images

---
**Last Updated:** November 2025
**Status:** ✅ Core site fully themed, calendar components inherit styles









