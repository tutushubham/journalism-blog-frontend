import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router';
import Layout from './components/Layout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Spinner from './components/Spinner.jsx';
import Home from './pages/Home.jsx';

// Every page but the home page loads on first visit to it, so phones download less up front.
const About = lazy(() => import('./pages/About.jsx'));
const Projects = lazy(() => import('./pages/Projects.jsx'));
const Play = lazy(() => import('./pages/Play.jsx'));
const PlayApp = lazy(() => import('./pages/PlayApp.jsx'));
const Blog = lazy(() => import('./pages/Blog.jsx'));
const Post = lazy(() => import('./pages/Post.jsx'));
const Life = lazy(() => import('./pages/Life.jsx'));
const NotFound = lazy(() => import('./pages/NotFound.jsx'));

// The writing tools are only for the owner, so they load separately and keep the public pages light.
const Login = lazy(() => import('./pages/admin/Login.jsx'));
const Setup = lazy(() => import('./pages/admin/Setup.jsx'));
const Dashboard = lazy(() => import('./pages/admin/Dashboard.jsx'));
const Editor = lazy(() => import('./pages/admin/Editor.jsx'));
const Factory = lazy(() => import('./pages/admin/Factory.jsx'));
const FactoryCard = lazy(() => import('./pages/admin/FactoryCard.jsx'));
const LifeEditor = lazy(() => import('./pages/admin/LifeEditor.jsx'));

export default function App() {
  return (
    <Suspense fallback={<Spinner full />}>
      <Routes>
        {/* The dashboard has its own look, so it sits outside the site's header, footer and effects. */}
        <Route element={<ProtectedRoute />}>
          <Route path="admin/factory" element={<Factory />}>
            <Route path="card/:owner/:repo/:number" element={<FactoryCard />} />
          </Route>
        </Route>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="about" element={<About />} />
          <Route path="projects" element={<Projects />} />
          <Route path="play" element={<Play />} />
          <Route path="play/:slug" element={<PlayApp />} />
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
            <Route path="admin/life" element={<LifeEditor />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
