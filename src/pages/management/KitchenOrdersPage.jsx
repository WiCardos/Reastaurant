import { useEffect, useState } from "react";
import OrderCard from "../../components/management/OrderCard";

const API_URL = "http://localhost:3000";

export default function KitchenOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  async function loadOrders() {
    setLoading(true);
    setError("");
    try {
      // Uso do GET 1.5v
      const response = await fetch(`${API_URL}/orders`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load orders.");
      }

      setOrders(data.orders || []);
    } catch (err) {
      setError(err.message || "Could not connect to backend on port 3000.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrders();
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

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="h3 mb-0">Kitchen Orders</h1>
        <button
          type="button"
          className="btn btn-outline-secondary btn-sm"
          onClick={loadOrders}
          disabled={loading}
        >
          Refresh
        </button>
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-muted">Loading orders...</p>
      ) : orders.length === 0 ? (
        <div className="alert alert-info">No orders placed yet.</div>
      ) : (
        <div className="row row-cols-1 row-cols-md-2 g-3">
          {orders.map((order) => (
            <div key={order.id} className="col">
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