import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router';
import Layout from './components/Layout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Spinner from './components/Spinner.jsx';
import Home from './pages/Home.jsx';
import About from './pages/About.jsx';
import Projects from './pages/Projects.jsx';
import Blog from './pages/Blog.jsx';
import Post from './pages/Post.jsx';
import Life from './pages/Life.jsx';
import NotFound from './pages/NotFound.jsx';

// The writing tools are only for the owner, so they load separately and keep the public pages light.
const Login = lazy(() => import('./pages/admin/Login.jsx'));
const Setup = lazy(() => import('./pages/admin/Setup.jsx'));
const Dashboard = lazy(() => import('./pages/admin/Dashboard.jsx'));
const Editor = lazy(() => import('./pages/admin/Editor.jsx'));

export default function App() {
  return (
    <Suspense fallback={<Spinner full />}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="about" element={<About />} />
          <Route path="projects" element={<Projects />} />
          <Route path="blog" element={<Blog />} />
          <Route path="blog/tag/:tag" element={<Blog />} />
          <Route path="blog/:slug" element={<Post />} />
          <Route path="life" element={<Life />} />
          <Route path="admin/login" element={<Login />} />
          <Route path="admin/setup" element={<Setup />} />
          <Route element={<ProtectedRoute />}>
            <Route path="admin" element={<Dashboard />} />
            <Route path="admin/new" element={<Editor />} />
            <Route path="admin/edit/:id" element={<Editor />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
