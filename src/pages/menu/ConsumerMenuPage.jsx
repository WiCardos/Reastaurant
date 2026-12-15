import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import MenuItemCard from "../../components/menu/MenuItemCard";

const API_URL = "http://localhost:3000";

const CATEGORIES = [
  { key: "entradas", label: "Entradas" },
  { key: "pratoPrincipal", label: "Prato Principal" },
  { key: "sobremesas", label: "Sobremesas" },
];

const STATUS_BADGES = {
  pendente: "bg-warning text-dark",
  "em confecção": "bg-info text-dark",
  entregue: "bg-success",
};

export default function ConsumerMenuPage() {
  const { user } = useAuth();

  // Utilização de Hooks: 2v
  const [menu, setMenu] = useState({
    entradas: [],
    pratoPrincipal: [],
    sobremesas: [],
  });
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");

  const [customerName, setCustomerName] = useState(user?.name || "");
  const [selectedItems, setSelectedItems] = useState([]);
  const [orderError, setOrderError] = useState("");
  const [orderSuccess, setOrderSuccess] = useState("");
  const [submittingOrder, setSubmittingOrder] = useState(false);

  const [myOrders, setMyOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  // Acrescentar uma funcionalidade / outro extra não falada em Aula: 2V
  async function loadMyOrders(idToMatch, { silent = false } = {}) {
    if (!idToMatch) return;
    if (!silent) setLoadingOrders(true);
    try {
      // Uso do GET 1.5v
      const response = await fetch(`${API_URL}/orders`);
      const data = await response.json();
      if (response.ok && Array.isArray(data.orders)) {
        const filtered = data.orders.filter(
          (o) => Number(o.customerId) === Number(idToMatch)
        );
        setMyOrders(filtered.reverse());
      }
    } catch {
      // Ignore silent refresh failure
    } finally {
      if (!silent) setLoadingOrders(false);
    }
  }

  useEffect(() => {
    let active = true;

    async function loadMenu() {
      setLoading(true);
      setFetchError("");
      try {
        // Uso do GET 1.5v
        const response = await fetch(`${API_URL}/menu`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load menu.");
        }

        if (active && data.menu) {
          setMenu({
            entradas: data.menu.entradas || [],
            pratoPrincipal: data.menu.pratoPrincipal || [],
            sobremesas: data.menu.sobremesas || [],
          });
        }
      } catch (err) {
        if (active) {
          setFetchError(err.message || "Could not connect to backend on port 3000.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadMenu();
    loadMyOrders(user?.id);
    return () => {
      active = false;
    };
  }, [user?.id]);

  // Acrescentar uma funcionalidade / outro extra não falada em Aula: 2V
  useEffect(() => {
    if (!user?.id) return;

    const timerId = setInterval(() => {
      loadMyOrders(user.id, { silent: true });
    }, 5000);

    return () => clearInterval(timerId);
  }, [user?.id]);

  function handleAddItem(item) {
    setOrderError("");
    setOrderSuccess("");
    setSelectedItems((prev) => [...prev, item]);
  }

  function handleRemoveItem(indexToRemove) {
    setSelectedItems((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  }

  const totalPrice = selectedItems.reduce(
    (sum, item) => sum + (Number(item.price) || 0),
    0
  );

  async function handleOrderSubmit(e) {
    e.preventDefault();
    setOrderError("");
    setOrderSuccess("");

    if (!customerName.trim()) {
      setOrderError("Please enter your name for the order.");
      return;
    }

    if (selectedItems.length === 0) {
      setOrderError("Please add at least one item from the menu.");
      return;
    }

    setSubmittingOrder(true);
    try {
      const response = await fetch(`${API_URL}/orders`, {
        // Uso do POST 1.5v
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerId: user?.id,
          customerName: customerName.trim(),
          items: selectedItems,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setOrderError(data.message || "Could not submit order.");
        return;
      }

      setOrderSuccess(
        `Order #${data.order?.id ?? ""} submitted for ${customerName.trim()}!`
      );
      setSelectedItems([]);
      loadMyOrders(user?.id);
    } catch {
      setOrderError("Could not connect to the server on port 3000.");
    } finally {
      setSubmittingOrder(false);
    }
  }

  const visibleCategories =
    selectedCategory === "all"
      ? CATEGORIES
      : CATEGORIES.filter((cat) => cat.key === selectedCategory);

  return (
    <div className="row g-4">
      <div className="col-lg-8">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
          <h1 className="h3 mb-0">Menu</h1>
          {/* Acrescentar uma funcionalidade / outro extra não falada em Aula: 2V */}
          <div className="btn-group btn-group-sm" role="group" aria-label="Filter menu">
            <button
              type="button"
              className={`btn ${selectedCategory === "all" ? "btn-dark" : "btn-outline-dark"
                }`}
              onClick={() => setSelectedCategory("all")}
            >
              All
            </button>
            {CATEGORIES.map((cat) => (
              <button
                key={cat.key}
                type="button"
                className={`btn ${selectedCategory === cat.key ? "btn-dark" : "btn-outline-dark"
                  }`}
                onClick={() => setSelectedCategory(cat.key)}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {loading && <p className="text-muted">Loading menu...</p>}

        {fetchError && (
          <div className="alert alert-danger" role="alert">
            {fetchError}
          </div>
        )}

        {!loading &&
          !fetchError &&
          visibleCategories.map(({ key, label }) => (
            <section key={key} className="mb-4">
              <h2 className="h5 border-bottom pb-2 mb-3">{label}</h2>
              {menu[key]?.length === 0 ? (
                <p className="text-muted small">No items in {label}.</p>
              ) : (
                <div className="row row-cols-1 row-cols-md-2 g-3">
                  {menu[key].map((item) => (
                    <div key={item.id} className="col">
                      {/* Utilizar componentes e props: 3v */}
                      <MenuItemCard item={item} onAdd={handleAddItem} />
                    </div>
                  ))}
                </div>
              )}
            </section>
          ))}
      </div>

      <div className="col-lg-4">
        <div className="card shadow-sm mb-4">
          <div className="card-body">
            <h2 className="h5 mb-3">Your Order</h2>

            {orderError && (
              <div className="alert alert-danger py-2 small" role="alert">
                {orderError}
              </div>
            )}

            {orderSuccess && (
              <div className="alert alert-success py-2 small" role="alert">
                {orderSuccess}
              </div>
            )}

            <form onSubmit={handleOrderSubmit}>
              <div className="mb-3">
                <label htmlFor="order-customer-name" className="form-label">
                  Customer Name
                </label>
                <input
                  id="order-customer-name"
                  type="text"
                  className="form-control"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  required
                />
              </div>

              {selectedItems.length === 0 ? (
                <p className="text-muted small">No dishes selected yet.</p>
              ) : (
                <ul className="list-group mb-3">
                  {selectedItems.map((item, idx) => (
                    <li
                      key={`${item.id}-${idx}`}
                      className="list-group-item d-flex justify-content-between align-items-center py-2"
                    >
                      <span className="small">
                        {item.name} ({Number(item.price).toFixed(2)} €)
                      </span>
                      <button
                        type="button"
                        className="btn btn-outline-danger btn-sm py-0 px-2"
                        onClick={() => handleRemoveItem(idx)}
                      >
                        ×
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              <div className="d-flex justify-content-between fw-bold mb-3">
                <span>Total</span>
                <span>{totalPrice.toFixed(2)} €</span>
              </div>

              <button
                type="submit"
                className="btn btn-success w-100"
                disabled={submittingOrder}
              >
                {submittingOrder ? "Sending order..." : "Place Order"}
              </button>
            </form>
          </div>
        </div>

        {/* Acrescentar uma funcionalidade / outro extra não falada em Aula: 2V */}
        <div className="card shadow-sm">
          <div className="card-body">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h2 className="h6 mb-0">My Order Status</h2>
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm py-0"
                onClick={() => loadMyOrders(user?.id)}
                disabled={loadingOrders}
              >
                Refresh
              </button>
            </div>

            {myOrders.length === 0 ? (
              <p className="text-muted small mb-0">
                No previous orders found for {customerName || "you"}.
              </p>
            ) : (
              <ul className="list-group list-group-flush">
                {myOrders.map((order) => (
                  <li
                    key={order.id}
                    className="list-group-item px-0 d-flex justify-content-between align-items-center"
                  >
                    <div className="small">
                      <strong>Order #{order.id}</strong> ({order.items?.length || 0}{" "}
                      items)
                    </div>
                    <span
                      className={`badge ${STATUS_BADGES[order.status] || "bg-secondary"
                        }`}
                    >
                      {order.status}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}