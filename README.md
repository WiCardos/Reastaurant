# Reastaurant

React + Vite restaurant management web application built with `react-router-dom` and Bootstrap, paired with a Node.js/Express JSON backend.

## Features & Roles

* **Authentication & Session State (`AuthContext`)**: User registration (`POST /signup`), login (`POST /login`), logout, and session persistence in `localStorage`.
* **Role-Based Route & UI Protection (`ProtectedRoute` & `MainLayout`)**:
  * **Consumidor (`consumidor`)**: Browse the menu by category (**Entradas**, **Prato Principal**, **Sobremesas**), filter categories, build an order, submit orders (`POST /orders`), and track personal order status by `customerId` with silent 5-second auto-refresh plus manual refresh.
  * **Gestor (`gestor`)**: Add new dishes to menu categories (`POST /menu`) and view/update kitchen order statuses (`GET /orders`, `PUT /orders/:id`) with status filter tabs, live badge counts, and silent 5-second auto-refresh plus manual refresh.
* **Fallback Routing**: Unknown routes render a 404 fallback page (`NotFoundPage`).

## Test Accounts (`backend/data/users.json`)

| ID | Role | Email | Password |
| :--- | :--- | :--- | :--- |
| `1` | `consumidor` | `c@email.com` | `c@email.com` |
| `2` | `gestor` | `g@email.com` | `g@email.com` |

## Getting Started

### 1. Backend (Port `3000`)

```bash
cd backend
npm install
node app.js
```

Available endpoints:
* `GET /users`, `POST /signup`, `POST /login`
* `GET /menu`, `POST /menu`
* `GET /orders`, `POST /orders`, `PUT /orders/:id`

### 2. Frontend (Vite)

Open a second terminal in the project root:

```bash
npm install
npm run dev
```

## Rubric Coverage

* **Layout Master**: `MainLayout` with shared navbar, `<Outlet />`, and footer.
* **Components & Props**: Modular UI components such as `MenuItemCard`, `OrderCard`, and `ProtectedRoute`.
* **Hooks**: `useState`, `useEffect` (data fetching and auto-refresh timers), `useContext`, `useNavigate`, and custom `useAuth` hook.
* **Routes & Fallback**: `createBrowserRouter` with protected role routes and `*` fallback route (`NotFoundPage`).
* **Forms & Validation**: Login, signup, dish creation, and order submission forms with validation and user feedback.
* **Authentication & Authorization**: `AuthContext`, `ProtectedRoute`, and role-based navigation/home screen.
* **HTTP Methods (`GET`, `POST`, `PUT`)**: Menu retrieval/creation, order retrieval/creation (`customerId`), and order status updates.
* **Creativity & Extra Features**: React-themed menu items, category and status filtering with live counts, and silent 5-second background auto-refresh with manual override.