# ⚛️ Chronus Frontend

<div align="center">

![React](https://img.shields.io/badge/react-19.1.1-blue.svg)
![Vite](https://img.shields.io/badge/vite-7.1.7-purple.svg)
![Redux](https://img.shields.io/badge/redux-2.9.0-purple.svg)
![Tailwind](https://img.shields.io/badge/tailwind-3.4.18-38bdf8.svg)

**Modern React frontend for Chronus calendar and event management platform**

</div>

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Tech Stack](#-tech-stack)
- [Getting Started](#-getting-started)
- [Development Setup](#-development-setup)
- [Project Structure](#-project-structure)
- [Features](#-features)
- [Theme System](#-theme-system)
- [Docker Development](#-docker-development)

---

## 🎯 Overview

The Chronus frontend is a modern, responsive React application featuring:
- **Multi-view Calendar** - Day, Week, Month, and Year views
- **Event Management** - Create, edit, and manage events
- **User Interface** - Beautiful, intuitive design with dark/light themes
- **Forum Integration** - Q&A system with comments and discussions
- **Real-time Updates** - Live notifications and state management

---

## 🛠️ Tech Stack

### Core
- **React** 19.1.1 - UI library
- **Vite** 7.1.7 - Build tool and dev server
- **React Router** 7.9.3 - Client-side routing
- **Redux Toolkit** 2.9.0 - State management

### Styling
- **Tailwind CSS** 3.4.18 - Utility-first CSS framework
- **CSS Modules** - Component-scoped styles
- **PostCSS** 8.5.6 - CSS processing
- **Autoprefixer** 10.4.22 - CSS vendor prefixing

### Development
- **ESLint** 9.36.0 - Code linting
- **TypeScript Types** - Type definitions for React

### Additional Libraries
- **react-date-range** 2.0.1 - Date picker component

---

## 🚀 Getting Started

### Prerequisites

- Node.js >= 20.9.0 (recommended)
- npm or yarn

### Installation

```bash
# Navigate to frontend directory
cd front

# Install dependencies
npm install
```

### Running the Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:5173`

### Building for Production

```bash
npm run build
```

The production build will be in the `dist/` directory.

### Preview Production Build

```bash
npm run preview
```

---

## 💻 Development Setup

### Local Development (without Docker)

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Start development server**
   ```bash
   npm run dev
   ```

3. **Open browser**
   - Navigate to `http://localhost:5173`
   - Hot Module Replacement (HMR) is enabled

### Docker Development

#### First Time Setup

1. **Build the Docker image**
   ```bash
   docker build -t front-dev -f Dockerfile.dev .
   ```

2. **Run the container with volume mounting**
   
   **Windows (absolute path):**
   ```bash
   docker run -it -p 5173:5173 -v C:\JS_study\vzaplitnyi-6620\front:/app -v node_mod_front:/app/node_modules -e CHOKIDAR_USEPOLLING=true front-dev
   ```
   
   **Relative path (recommended):**
   ```bash
   docker run -it -p 5173:5173 -v .:/app -v node_mod_front:/app/node_modules -e CHOKIDAR_USEPOLLING=true front-dev
   ```

   > 💡 **Note**: `CHOKIDAR_USEPOLLING=true` enables file watching on Windows

3. **Subsequent runs**
   ```bash
   # Start existing container
   docker start -ai <container_id_or_name>
   ```

#### Managing Dependencies in Docker

To add new dependencies while the container is running:

1. **Open a new terminal**
2. **Enter the running container**
   ```bash
   docker exec -it <container_id_or_name> sh
   ```
3. **Install the package**
   ```bash
   # For regular dependencies
   npm install <package-name>
   
   # For dev dependencies
   npm install -D <package-name>
   ```
4. The package will be saved in the `node_mod_front` volume

#### Example: Installing Tailwind CSS

```bash
docker exec -it <container_id_or_name> sh
npm install -D tailwindcss autoprefixer postcss
```

---

## 📁 Project Structure

```
front/
├── src/
│   ├── components/          # React components
│   │   ├── Header/          # Navigation header
│   │   ├── CalendarEvent/   # Event display component
│   │   ├── EventPopup/      # Event details popup
│   │   ├── EventEditPopup/  # Event editing popup
│   │   ├── ThemeToggle/     # Dark/light theme toggle
│   │   ├── WeekCalendar/    # Week view calendar
│   │   ├── DayCalendar/     # Day view calendar
│   │   ├── MonthCalendar/   # Month view calendar
│   │   └── ...              # Many more components
│   ├── pages/               # Page components
│   │   ├── Home/            # Home page
│   │   ├── ProfilePage/     # User profile
│   │   ├── DayCalendar/     # Day calendar page
│   │   ├── WeekCalendar/    # Week calendar page
│   │   └── ...
│   ├── store/               # Redux store
│   │   ├── index.js         # Store configuration
│   │   ├── authSlice.js     # Authentication state
│   │   ├── calendarSlice.js # Calendar state
│   │   ├── themeSlice.js    # Theme state
│   │   └── ...
│   ├── apiSevises/          # API service functions
│   │   ├── authorization.js
│   │   ├── calendar.js
│   │   ├── users.js
│   │   └── ...
│   ├── hooks/               # Custom React hooks
│   │   ├── checkAuthorization.js
│   │   └── useAuthAction.js
│   ├── utils/               # Utility functions
│   │   ├── time_functions.js
│   │   ├── slot_position_functions.js
│   │   └── ...
│   ├── svgs/                # SVG icons
│   ├── App.jsx              # Main app component
│   ├── main.jsx             # Application entry point
│   └── index.css            # Global styles & CSS variables
├── public/                  # Static assets
├── index.html               # HTML template
├── vite.config.js           # Vite configuration
├── tailwind.config.js       # Tailwind configuration
├── postcss.config.js        # PostCSS configuration
├── eslint.config.js         # ESLint configuration
└── package.json
```

---

## ✨ Features

### Calendar Views

- **Day View** - Hourly time slots with event positioning
- **Week View** - 7-day grid with time slots
- **Month View** - Traditional calendar grid
- **Year View** - Annual overview

### Event Management

- Create events with title, description, time, and location
- Edit existing events
- Delete events
- Set event categories and colors
- Add guests to events
- Set reminders and deadlines
- Day-long event support

### User Interface

- **Responsive Design** - Mobile, tablet, and desktop support
- **Dark/Light Theme** - Toggle between themes
- **Smooth Animations** - Polished transitions
- **Accessible** - WCAG compliant components
- **Snow Effect** - Optional festive animation

### State Management

- Redux Toolkit for global state
- Local component state for UI
- Persistent theme preferences (localStorage)
- Optimistic updates for better UX

---

## 🎨 Theme System

The application features a complete theme system with dark and light modes.

### Quick Start

1. **Toggle Theme**: Click the theme toggle button in the header
2. **Persistent**: Your preference is saved automatically
3. **System-wide**: All components support both themes

### Documentation

For complete theme system documentation, see:
- **[README_THEME_SYSTEM.md](./README_THEME_SYSTEM.md)** - Complete theme guide
- **[THEME_SYSTEM_GUIDE.md](./THEME_SYSTEM_GUIDE.md)** - Implementation details
- **[THEME_IMPLEMENTATION_STATUS.md](./THEME_IMPLEMENTATION_STATUS.md)** - Component status

### Using Themes in Components

```css
/* Use CSS variables */
.my-component {
  background-color: var(--bg-primary);
  color: var(--text-primary);
  border: 1px solid var(--border-color);
}

/* Use Tailwind dark mode */
<div className="bg-white dark:bg-gray-800">
  <p className="text-gray-900 dark:text-white">Content</p>
</div>
```

---

## 📝 Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

---

## 🎯 Key Components

### Calendar Components
- `WeekCalendar` - Weekly view with time slots
- `DayCalendar` - Single day detailed view
- `MonthCalendar` - Monthly grid view
- `YearCalendar` - Annual overview
- `CalendarEvent` - Individual event display
- `TimeLabels` - Time slot labels

### Event Components
- `EventPopup` - Event details modal
- `EventEditPopup` - Event editing form
- `EventCreationPopup` - New event creation
- `GuestsSelector` - Guest invitation interface

### UI Components
- `Header` - Navigation and user menu
- `ThemeToggle` - Dark/light mode switch
- `GlobalModal` - Modal system
- `Toast` - Notification toasts
- `SnowEffect` - Animated snow effect

---

## 🔧 Configuration

### Vite Configuration

Located in `vite.config.js`:
- React plugin configuration
- SVG import handling
- Build optimizations

### Tailwind Configuration

Located in `tailwind.config.js`:
- Dark mode: `class` strategy
- Custom color palette
- Content paths for purging

### ESLint Configuration

Located in `eslint.config.js`:
- React hooks rules
- React refresh plugin
- Code quality rules

---

## 🐳 Docker Development Tips

### File Watching Issues

If file changes aren't detected:
- Ensure `CHOKIDAR_USEPOLLING=true` is set
- Check volume mounting is correct
- Restart the container

### Performance

- Use volume mounting for `node_modules` to avoid slow installs
- Hot reload should work automatically
- Check container logs if HMR isn't working

### Troubleshooting

**Port 5173 already in use:**
```bash
# Change port in vite.config.js or use different port
docker run -it -p 5174:5173 ...
```

**Styles not updating:**
- Clear browser cache
- Restart dev server
- Check Tailwind config paths

---

## 📚 Additional Resources

- [React Documentation](https://react.dev/)
- [Vite Documentation](https://vitejs.dev/)
- [Redux Toolkit Documentation](https://redux-toolkit.js.org/)
- [Tailwind CSS Documentation](https://tailwindcss.com/)
- [React Router Documentation](https://reactrouter.com/)

---

## 🎨 UI/UX Guidelines

### Component Development

1. **Use CSS variables** for colors (theme support)
2. **Add transitions** for smooth theme changes
3. **Test both themes** when adding new components
4. **Use semantic HTML** for accessibility
5. **Follow responsive design** principles

### Styling Best Practices

- Prefer CSS Modules for component-specific styles
- Use Tailwind for utility classes
- Maintain consistent spacing and typography
- Test on multiple screen sizes

---

<div align="center">

**Frontend Application for Chronus Platform**

[⬆ Back to Top](#️-chronus-frontend)

</div>
