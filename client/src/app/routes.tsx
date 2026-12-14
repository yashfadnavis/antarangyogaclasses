import { lazy } from 'react';
import type { RouteObject } from 'react-router-dom';
import Layout from './Layout';
import Home from '../pages/Home';
import RouteError from '../pages/RouteError';

const OurStory = lazy(() => import('../pages/OurStory'));
const Services = lazy(() => import('../pages/Services'));
const Locations = lazy(() => import('../pages/Locations'));
const TestimonialsPage = lazy(() => import('../pages/TestimonialsPage'));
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
const Blog = lazy(() => import('../pages/Blog'));
const BlogPost = lazy(() => import('../pages/BlogPost'));
const CustomPage = lazy(() => import('../pages/CustomPage'));
const AdminApp = lazy(() => import('../admin/AdminApp'));

/** One route table for the browser router and the server renderer (entry-server.tsx). */
export const routes: RouteObject[] = [
  {
    element: <Layout />,
    errorElement: <RouteError />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/services', element: <Services /> },
      { path: '/locations', element: <Locations /> },
      { path: '/testimonials', element: <TestimonialsPage /> },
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
      { path: '/blog', element: <Blog /> },
      { path: '/blog/:slug', element: <BlogPost /> },
      { path: '/privacy', element: <Legal kind="privacy" /> },
      { path: '/terms', element: <Legal kind="terms" /> },
      // Pages built in the admin live at /<address>; anything else falls through to the 404 page.
      { path: '*', element: <CustomPage /> },
    ],
  },
  // The admin panel is client-only (never server-rendered or indexed).
  { path: '/admin/*', element: <AdminApp />, errorElement: <RouteError /> },
];
