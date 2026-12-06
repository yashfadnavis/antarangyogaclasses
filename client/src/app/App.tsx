import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { ContentProvider, type InitialData } from '../content';
import { routes } from './routes';

const router = createBrowserRouter(routes);

export default function App({ initial }: { initial: InitialData }) {
  return (
    <ContentProvider initial={initial}>
      <RouterProvider router={router} />
    </ContentProvider>
  );
}
