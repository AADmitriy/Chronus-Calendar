# 💻 Development Workflow

<div align="center">

**Guide for developers working on Chronus**

</div>

---

## 📋 Table of Contents

- [Getting Started](#-getting-started)
- [Development Setup](#-development-setup)
- [Code Standards](#-code-standards)
- [Git Workflow](#-git-workflow)
- [Testing](#-testing)
- [Debugging](#-debugging)
- [Common Tasks](#-common-tasks)

---

## 🚀 Getting Started

### Prerequisites
- Node.js >= 20.9.0
- Docker and Docker Compose
- Git
- Code editor (VS Code recommended)

### Initial Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd vzaplitnyi-6620
   ```

2. **Install root dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   - Copy `.env.example` to `.env.dev` and `.env.prod`
   - Fill in required values

4. **Start database**
   ```bash
   npm run start:db_server
   ```

5. **Initialize database**
   ```bash
   npm run create:db_collections
   ```

---

## 💻 Development Setup

### Frontend Development

```bash
cd front
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`

### Backend Development

```bash
cd API
npm install
npm run dev
```

Backend runs on `http://localhost:3001` (or port from `.env.dev`)

### Docker Development

See individual README files:
- [Frontend README](../front/README.md#docker-development)
- [Backend README](../API/README.md#docker-development)

---

## 📝 Code Standards

### JavaScript/React

- **ES6+ syntax** - Use modern JavaScript features
- **Functional components** - Prefer function components over classes
- **Hooks** - Use React hooks for state and effects
- **Async/await** - Prefer over promises
- **Destructuring** - Use object/array destructuring
- **Arrow functions** - Use for callbacks and short functions

### Naming Conventions

- **Components**: PascalCase (`EventPopup.jsx`)
- **Files**: Match component name
- **Functions**: camelCase (`createEvent`)
- **Constants**: UPPER_SNAKE_CASE (`API_BASE_URL`)
- **CSS Classes**: kebab-case (`event-popup`)

### Code Organization

```
Component/
├── Component.jsx        # Main component
├── Component.module.css # Styles
└── index.js            # Export (optional)
```

### Import Order

1. React and libraries
2. Third-party components
3. Local components
4. Utilities and hooks
5. Styles
6. Types (if TypeScript)

Example:
```javascript
import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import Button from '../Button/Button';
import { createEvent } from '../../apiSevises/calendar';
import styles from './EventPopup.module.css';
```

---

## 🔀 Git Workflow

### Branch Strategy

- `main` - Production-ready code
- `develop` - Development branch (if used)
- `feature/*` - New features
- `fix/*` - Bug fixes
- `docs/*` - Documentation updates

### Commit Messages

Follow conventional commits:
```
type(scope): description

Examples:
feat(calendar): add event drag and drop
fix(auth): resolve token refresh issue
docs(readme): update setup instructions
refactor(api): simplify calendar service
```

### Types
- `feat` - New feature
- `fix` - Bug fix
- `docs` - Documentation
- `style` - Formatting
- `refactor` - Code restructuring
- `test` - Tests
- `chore` - Maintenance

### Pull Request Process

1. Create feature branch
2. Make changes
3. Test thoroughly
4. Update documentation if needed
5. Create pull request
6. Code review
7. Merge after approval

---

## 🧪 Testing

### Manual Testing

1. **Test in browser**
   - Open DevTools console
   - Check for errors
   - Test all user flows

2. **Test API endpoints**
   - Use Postman collection
   - Check Network tab
   - Verify responses

3. **Test responsive design**
   - Use browser DevTools
   - Test on different screen sizes
   - Test on real devices

### Testing Checklist

- [ ] Feature works as expected
- [ ] No console errors
- [ ] API calls succeed
- [ ] Responsive on mobile
- [ ] Theme switching works
- [ ] No linting errors
- [ ] Documentation updated

See [Testing Guide](./testing.md) for detailed test scenarios.

---

## 🐛 Debugging

### Frontend Debugging

1. **Browser DevTools**
   - Console for errors
   - Network tab for API calls
   - React DevTools for component state
   - Redux DevTools for store state

2. **Console Logging**
   - Use prefixed logs: `[ComponentName] message`
   - Remove logs before committing
   - Use `console.error` for errors

3. **React DevTools**
   - Inspect component props
   - Check component state
   - Profile performance

### Backend Debugging

1. **Server Logs**
   - Check terminal output
   - Look for error messages
   - Check request/response logs

2. **Database**
   - Use MongoDB Compass
   - Check collections
   - Verify data structure

3. **API Testing**
   - Use Postman
   - Test endpoints directly
   - Check response status codes

### Common Issues

**CORS Errors**
- Check backend CORS configuration
- Verify frontend proxy settings

**Authentication Issues**
- Check token expiration
- Verify token refresh flow
- Check cookie settings

**State Not Updating**
- Check Redux DevTools
- Verify action dispatch
- Check reducer logic

---

## 🔧 Common Tasks

### Adding a New Component

1. Create component directory
2. Create component file
3. Create CSS module
4. Export component
5. Import and use

### Adding a New API Endpoint

1. Add function to API service
2. Create Redux thunk (if needed)
3. Add reducer case
4. Use in component
5. Test endpoint

### Adding a New Route

1. Add route to `App.jsx`
2. Create page component
3. Add navigation link
4. Test routing

### Updating Styles

1. Use CSS Modules for components
2. Use Tailwind for utilities
3. Use CSS variables for theming
4. Test both themes
5. Test responsive design

---

## 📚 Resources

### Documentation
- [React Documentation](https://react.dev/)
- [Redux Toolkit](https://redux-toolkit.js.org/)
- [Express.js](https://expressjs.com/)
- [MongoDB](https://www.mongodb.com/docs/)

### Internal Docs
- [API Endpoints](./api-endpoints.md)
- [Architecture](./architecture.md)
- [Calendar Integration](./calendar-integration.md)
- [Testing Guide](./testing.md)

---

## 🎯 Best Practices

### Code Quality
- Write readable, self-documenting code
- Add comments for complex logic
- Keep functions small and focused
- Avoid deep nesting
- Use meaningful variable names

### Performance
- Optimize re-renders
- Use React.memo when appropriate
- Lazy load routes
- Optimize images
- Minimize bundle size

### Security
- Never commit secrets
- Validate all inputs
- Sanitize user data
- Use HTTPS in production
- Keep dependencies updated

### Accessibility
- Use semantic HTML
- Add ARIA labels
- Ensure keyboard navigation
- Maintain color contrast
- Test with screen readers

---

<div align="center">

**Development Workflow Guide**  
*Last Updated: Current*

</div>

