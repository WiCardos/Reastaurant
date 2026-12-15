import { useEffect, useState } from "react";
import OrderCard from "../../components/management/OrderCard";

const API_URL = "http://localhost:3000";

const FILTER_TABS = [
  { key: "all", label: "All" },
  { key: "pendente", label: "Pendente" },
  { key: "em confecção", label: "Em Confecção" },
  { key: "entregue", label: "Entregue" },
];

export default function KitchenOrdersPage() {
  // Utilização de Hooks: 2v
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  async function loadOrders({ silent = false } = {}) {
    if (!silent) {
      setLoading(true);
      setError("");
    }
    try {
      // Uso do GET 1.5v
      const response = await fetch(`${API_URL}/orders`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load orders.");
      }

      setOrders(data.orders || []);
      setError("");
    } catch (err) {
      if (!silent) {
        setError(err.message || "Could not connect to backend on port 3000.");
      }
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  }

  useEffect(() => {
    loadOrders();
  }, []);

  // Acrescentar uma funcionalidade / outro extra não falada em Aula: 2V
  useEffect(() => {
    const timerId = setInterval(() => {
      loadOrders({ silent: true });
    }, 5000);

    return () => clearInterval(timerId);
  }, []);

  async function handleStatusChange(orderId, newStatus) {
    setError("");
    setUpdatingId(orderId);
    try {
      const response = await fetch(`${API_URL}/orders/${orderId}`, {
        // Uso do PUT 1.5v
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Could not update order status.");
        return;
      }

      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? data.order : o))
      );
    } catch {
      setError("Could not connect to backend on port 3000.");
    } finally {
      setUpdatingId(null);
    }
  }

  // Acrescentar uma funcionalidade / outro extra não falada em Aula: 2V
  function getCount(key) {
    if (key === "all") return orders.length;
    return orders.filter((o) => o.status === key).length;
  }

  const filteredOrders =
    statusFilter === "all"
      ? orders
      : orders.filter((o) => o.status === statusFilter);

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h1 className="h3 mb-0">Kitchen Orders</h1>
        <button
          type="button"
          className="btn btn-outline-secondary btn-sm"
          onClick={() => loadOrders()}
        >
          Refresh
        </button>
      </div>

      {/* Acrescentar uma funcionalidade / outro extra não falada em Aula: 2V */}
      <div className="btn-group btn-group-sm mb-4" role="group" aria-label="Filter orders">
        {FILTER_TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            className={`btn ${
              statusFilter === tab.key ? "btn-dark" : "btn-outline-dark"
            }`}
            onClick={() => setStatusFilter(tab.key)}
          >
            {tab.label}{" "}
            <span className="badge bg-secondary ms-1">{getCount(tab.key)}</span>
          </button>
        ))}
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-muted">Loading orders...</p>
      ) : !error && filteredOrders.length === 0 ? (
        <div className="alert alert-info">No orders in this category.</div>
      ) : (
        <div className="row row-cols-1 row-cols-md-2 g-3">
          {filteredOrders.map((order) => (
            <div key={order.id} className="col">
              {/* Utilizar componentes e props: 3v */}
              <OrderCard
                order={order}
                onStatusChange={handleStatusChange}
                updatingId={updatingId}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}