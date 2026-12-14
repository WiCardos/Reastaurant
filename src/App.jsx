import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import MainLayout from "./layouts/MainLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import NotFoundPage from "./pages/NotFoundPage";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/auth/LoginPage";
import SignupPage from "./pages/auth/SignupPage";
import ConsumerMenuPage from "./pages/menu/ConsumerMenuPage";
import ManagerMenuPage from "./pages/management/ManagerMenuPage";
import KitchenOrdersPage from "./pages/management/KitchenOrdersPage";

// Usar correctamente o sistema de rotas: 1.5v
const router = createBrowserRouter([
  {
    path: "/",
    // Criar um layout master e aplica-lo às páginas: 1V
    element: <MainLayout />,
    errorElement: <NotFoundPage />,
    children: [
      //Equivalent to "/", just the React Router way for a parent's default child route
      //  and avoids repeating "/"
      { index: true, element: <HomePage /> },
      // Criar um sistema de Autenticação: 1.5V
      { path: "login", element: <LoginPage /> },
      { path: "signup", element: <SignupPage /> },
      // Utilizar protecção de rotas: 1V
      {
        element: <ProtectedRoute allowedRoles={["consumidor"]} />,
        // A rota para acesso deve estar protegida ao role consumidor.
        // Só o consumidor é que vê esta rota, o manager não pode fazer encomendas.
        // Nem outros perfis.
        children: [{ path: "menu", element: <ConsumerMenuPage /> }],
      },
      {
        element: <ProtectedRoute allowedRoles={["gestor"]} />,
        children: [
          { path: "manage-menu", element: <ManagerMenuPage /> },
          { path: "kitchen", element: <KitchenOrdersPage /> },
        ],
      },
      // With this "catch all" we keep seeing the MainLayout,
      //  whereas with errorElement we just see the NotFoundPage
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);

export default function App() {
  return (
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  );
}