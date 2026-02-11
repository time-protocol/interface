import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { Layout } from './components/Layout'
import { routeChildren } from './config/routes'

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: routeChildren,
  },
])

function App() {
  return <RouterProvider router={router} />
}

export default App
