# Blog Frontend

React frontend for the Medium-style blog application built with Vite, Tailwind CSS, and modern React patterns.

## 📋 Features

- **Modern React**: Built with React 18 and Hooks
- **Fast Development**: Vite for lightning-fast development
- **Beautiful UI**: Tailwind CSS for utility-first styling
- **Authentication**: JWT-based authentication with context
- **Responsive Design**: Mobile-first responsive design
- **Rich Editor**: Markdown support for blog posts
- **Image Upload**: Drag-and-drop image uploads
- **Real-time Updates**: Live likes and comments
- **Social Sharing**: Pre-built share buttons

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- Backend API running (see ../backend/README.md)

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

### Environment Configuration

Create a `.env.local` file in the frontend directory:

```env
# API Configuration
VITE_API_URL=http://localhost:5000/api

# Optional: Analytics
VITE_GA_TRACKING_ID=your-google-analytics-id

# Optional: Social Media
VITE_TWITTER_HANDLE=@yourusername
VITE_LINKEDIN_URL=https://linkedin.com/in/yourprofile
```

## 📁 Project Structure

```
frontend/src/
├── components/          # Reusable UI components
│   ├── Layout/         # Layout components
│   │   ├── Header.jsx
│   │   ├── Footer.jsx
│   │   └── Layout.jsx
│   ├── UI/             # Basic UI components
│   │   ├── Button.jsx
│   │   ├── Input.jsx
│   │   ├── Modal.jsx
│   │   └── LoadingSpinner.jsx
│   ├── Posts/          # Post-related components
│   │   ├── PostCard.jsx
│   │   ├── PostList.jsx
│   │   ├── PostEditor.jsx
│   │   └── PostActions.jsx
│   ├── Comments/       # Comment components
│   │   ├── CommentList.jsx
│   │   ├── CommentForm.jsx
│   │   └── CommentItem.jsx
│   ├── Auth/           # Authentication components
│   │   ├── LoginForm.jsx
│   │   ├── RegisterForm.jsx
│   │   └── ProtectedRoute.jsx
│   └── Common/         # Common components
│       ├── SEO.jsx
│       ├── ShareButtons.jsx
│       └── Pagination.jsx
├── pages/              # Page components
│   ├── Auth/
│   │   ├── Login.jsx
│   │   └── Register.jsx
│   ├── Dashboard/
│   │   ├── Dashboard.jsx
│   │   ├── CreatePost.jsx
│   │   ├── EditPost.jsx
│   │   └── MyPosts.jsx
│   ├── Home.jsx
│   ├── PostDetail.jsx
│   ├── Profile.jsx
│   ├── About.jsx
│   └── NotFound.jsx
├── contexts/           # React contexts
│   ├── AuthContext.jsx
│   └── ThemeContext.jsx
├── services/           # API services
│   └── api.js
├── utils/              # Utility functions
│   ├── constants.js
│   ├── helpers.js
│   └── formatters.js
├── hooks/              # Custom hooks
│   ├── useAuth.js
│   ├── usePosts.js
│   └── useLocalStorage.js
├── App.jsx             # Main app component
├── main.jsx            # Entry point
└── index.css           # Global styles
```

## 🎨 Component Architecture

### Layout Components

```jsx
// Layout/Layout.jsx
// Main layout wrapper with header, main content, and footer

// Layout/Header.jsx
// Navigation, user menu, search

// Layout/Footer.jsx
// Footer links, social media, copyright
```

### UI Components

```jsx
// UI/Button.jsx
// Reusable button with variants (primary, secondary, danger)

// UI/Input.jsx
// Form input with validation states

// UI/Modal.jsx
// Reusable modal component

// UI/LoadingSpinner.jsx
// Loading indicators in different sizes
```

### Post Components

```jsx
// Posts/PostCard.jsx
// Post preview card for lists

// Posts/PostList.jsx
// List of posts with pagination

// Posts/PostEditor.jsx
// Rich text editor for creating/editing posts

// Posts/PostActions.jsx
// Like, comment, share buttons
```

## 🔧 Key Features Implementation

### Authentication Flow

```jsx
// AuthContext provides:
// - User state management
// - Login/logout functions
// - Token persistence
// - Route protection

// Usage:
import { useAuth } from '../contexts/AuthContext';

function Component() {
  const { user, login, logout, isAuthenticated } = useAuth();
  
  // Component logic
}
```

### API Integration

```jsx
// services/api.js provides:
// - Axios instance with interceptors
// - Authentication headers
// - Error handling
// - Request/response formatting

// Usage:
import { postsAPI } from '../services/api';

const posts = await postsAPI.getPosts();
const post = await postsAPI.createPost(postData);
```

### State Management

```jsx
// Using React Context for global state:
// - AuthContext: User authentication
// - ThemeContext: UI theme preferences

// Local state with useState/useReducer:
// - Component-specific state
// - Form state
// - UI state (loading, errors)
```

### Responsive Design

```jsx
// Tailwind CSS breakpoints:
// - sm: 640px and up
// - md: 768px and up
// - lg: 1024px and up
// - xl: 1280px and up

// Example responsive classes:
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
  {/* Responsive grid */}
</div>
```

## 🛠️ Development Guide

### Running the Development Server

```bash
# Start with hot reloading
npm run dev

# The app will be available at:
# http://localhost:3000
```

### Building for Production

```bash
# Create optimized production build
npm run build

# Preview production build locally
npm run preview
```

### Linting and Formatting

```bash
# Run ESLint
npm run lint

# Fix ESLint issues
npm run lint -- --fix
```

### Adding New Components

1. **Create component file**:
   ```bash
   # Create in appropriate directory
   touch src/components/UI/NewComponent.jsx
   ```

2. **Component template**:
   ```jsx
   import React from 'react';
   import PropTypes from 'prop-types';
   
   const NewComponent = ({ prop1, prop2 }) => {
     return (
       <div className="component-styles">
         {/* Component content */}
       </div>
     );
   };
   
   NewComponent.propTypes = {
     prop1: PropTypes.string.isRequired,
     prop2: PropTypes.bool,
   };
   
   NewComponent.defaultProps = {
     prop2: false,
   };
   
   export default NewComponent;
   ```

3. **Export from index** (if using index files):
   ```jsx
   // components/UI/index.js
   export { default as NewComponent } from './NewComponent';
   ```

### Adding New Pages

1. **Create page component**:
   ```jsx
   // pages/NewPage.jsx
   import React from 'react';
   import SEO from '../components/Common/SEO';
   
   const NewPage = () => {
     return (
       <>
         <SEO 
           title="Page Title"
           description="Page description"
         />
         <div className="container mx-auto px-4">
           {/* Page content */}
         </div>
       </>
     );
   };
   
   export default NewPage;
   ```

2. **Add to routing**:
   ```jsx
   // App.jsx
   import NewPage from './pages/NewPage';
   
   // Add route
   <Route path="/new-page" element={<NewPage />} />
   ```

## 🎯 Best Practices

### Component Design

- **Single Responsibility**: Each component has one clear purpose
- **Composition over Inheritance**: Build complex UIs from simple components
- **Props Interface**: Clear and well-documented prop interfaces
- **Default Props**: Provide sensible defaults where appropriate

### State Management

- **Local First**: Use local state when possible
- **Context for Global**: Use context for truly global state
- **Immutable Updates**: Always create new state objects
- **Derived State**: Calculate derived state in render

### Performance

- **React.memo**: Memoize expensive components
- **useMemo/useCallback**: Memoize expensive calculations
- **Code Splitting**: Lazy load routes and heavy components
- **Image Optimization**: Use optimized images and lazy loading

### Styling

- **Utility First**: Use Tailwind CSS utilities
- **Component Classes**: Create component-specific classes when needed
- **Responsive Design**: Mobile-first responsive design
- **Consistent Spacing**: Use consistent spacing scale

## 📦 Build and Deployment

### Build Output

```bash
npm run build
```

Creates optimized production build in `dist/` directory:

```
dist/
├── assets/
│   ├── index-[hash].js    # Main JavaScript bundle
│   ├── index-[hash].css   # Main CSS bundle
│   └── [other-assets]     # Images, fonts, etc.
├── index.html             # Main HTML file
└── vite.svg              # Favicon
```

### Deployment to Vercel

1. **Connect GitHub repository**:
   - Go to [vercel.com](https://vercel.com)
   - Import your repository

2. **Configure build settings**:
   ```yaml
   Build Command: npm run build
   Output Directory: dist
   Install Command: npm install
   ```

3. **Set environment variables**:
   ```env
   VITE_API_URL=https://your-backend.railway.app/api
   ```

4. **Deploy**:
   - Vercel automatically deploys on push to main branch

### Environment-Specific Builds

```bash
# Development
VITE_API_URL=http://localhost:5000/api npm run build

# Staging
VITE_API_URL=https://staging-api.example.com/api npm run build

# Production
VITE_API_URL=https://api.yourdomain.com/api npm run build
```

## 🐛 Troubleshooting

### Common Issues

1. **API Connection Errors**:
   ```bash
   # Check environment variables
   echo $VITE_API_URL
   
   # Verify backend is running
   curl http://localhost:5000/health
   ```

2. **Build Failures**:
   ```bash
   # Clear node_modules and reinstall
   rm -rf node_modules package-lock.json
   npm install
   
   # Clear Vite cache
   rm -rf node_modules/.vite
   ```

3. **Authentication Issues**:
   ```bash
   # Check localStorage in browser dev tools
   localStorage.getItem('authToken')
   
   # Clear auth state
   localStorage.removeItem('authToken')
   localStorage.removeItem('userData')
   ```

4. **Styling Issues**:
   ```bash
   # Ensure Tailwind is working
   # Check if base styles are applied
   
   # Regenerate Tailwind (if needed)
   npm run build
   ```

### Debug Tools

- **React Developer Tools**: Browser extension for React debugging
- **Browser DevTools**: Network tab for API requests
- **Console Logging**: Use console.log for debugging
- **Vite DevTools**: Built-in development server debugging

## 🚀 Performance Optimization

### Code Splitting

```jsx
// Lazy load pages
const Dashboard = lazy(() => import('./pages/Dashboard/Dashboard'));

// Use Suspense for loading states
<Suspense fallback={<LoadingSpinner />}>
  <Dashboard />
</Suspense>
```

### Image Optimization

```jsx
// Use optimized images
<img 
  src={optimizedUrl} 
  srcSet={`${optimizedUrl} 1x, ${highResUrl} 2x`}
  loading="lazy"
  alt="Description"
/>
```

### Bundle Analysis

```bash
# Analyze bundle size
npm run build
npx vite-bundle-analyzer dist
```

## 📱 Mobile Considerations

- **Touch Targets**: Minimum 44px touch targets
- **Performance**: Optimize for slower mobile networks
- **Responsive Images**: Serve appropriate image sizes
- **Offline Support**: Consider service worker for caching

## 🔒 Security Considerations

- **XSS Prevention**: Sanitize user input
- **Authentication**: Secure token storage
- **HTTPS**: Always use HTTPS in production
- **Content Security Policy**: Implement CSP headers

## 📄 License

MIT License - see LICENSE file for details. 