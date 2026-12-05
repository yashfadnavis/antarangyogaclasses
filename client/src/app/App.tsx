import { lazy } from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import Layout from './Layout';
import Home from '../pages/Home';
import RouteError from '../pages/RouteError';

const OurStory = lazy(() => import('../pages/OurStory'));
const Programs = lazy(() => import('../pages/Programs'));
const ProgramDetail = lazy(() => import('../pages/ProgramDetail'));
const Studio = lazy(() => import('../pages/Studio'));
const Online = lazy(() => import('../pages/Online'));
const Schedule = lazy(() => import('../pages/Schedule'));
const Instructors = lazy(() => import('../pages/Instructors'));
const Gallery = lazy(() => import('../pages/Gallery'));
const Contact = lazy(() => import('../pages/Contact'));
const Faq = lazy(() => import('../pages/Faq'));
const Legal = lazy(() => import('../pages/Legal'));
const NotFound = lazy(() => import('../pages/NotFound'));

const router = createBrowserRouter([
  {
    element: <Layout />,
    errorElement: <RouteError />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/our-story', element: <OurStory /> },
      { path: '/programs', element: <Programs /> },
      { path: '/programs/:slug', element: <ProgramDetail /> },
      { path: '/studio', element: <Studio /> },
      { path: '/online', element: <Online /> },
      { path: '/schedule', element: <Schedule /> },
      { path: '/instructors', element: <Instructors /> },
      { path: '/gallery', element: <Gallery /> },
      { path: '/contact', element: <Contact /> },
      { path: '/faq', element: <Faq /> },
      { path: '/privacy', element: <Legal kind="privacy" /> },
      { path: '/terms', element: <Legal kind="terms" /> },
      { path: '*', element: <NotFound /> },
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
