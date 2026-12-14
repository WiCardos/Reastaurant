import { useEffect, useState } from "react";

const API_URL = "http://localhost:3000";

const CATEGORY_OPTIONS = [
  { value: "entradas", label: "Entradas" },
  { value: "pratoPrincipal", label: "Prato Principal" },
  { value: "sobremesas", label: "Sobremesas" },
];

export default function ManagerMenuPage() {
  // Utilização de Hooks: 2v
  const [category, setCategory] = useState("entradas");
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [menu, setMenu] = useState({
    entradas: [],
    pratoPrincipal: [],
    sobremesas: [],
  });
  const [loadingMenu, setLoadingMenu] = useState(true);

  useEffect(() => {
    let active = true;

    async function fetchMenu() {
      try {
        // Uso do GET 1.5v
        const response = await fetch(`${API_URL}/menu`);
        const data = await response.json();
        if (active && response.ok && data.menu) {
          setMenu({
            entradas: data.menu.entradas || [],
            pratoPrincipal: data.menu.pratoPrincipal || [],
            sobremesas: data.menu.sobremesas || [],
          });
        }
      } catch {
        // Handled if submission fails or menu is empty
      } finally {
        if (active) setLoadingMenu(false);
      }
    }

    fetchMenu();
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    const numericPrice = Number(price);
    if (!name.trim()) {
      setError("Please enter the dish name.");
      return;
    }
    if (Number.isNaN(numericPrice) || numericPrice <= 0) {
      setError("Please enter a valid price greater than 0.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(`${API_URL}/menu`, {
        // Uso do POST 1.5v
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          name: name.trim(),
          price: numericPrice,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Could not add menu item.");
        return;
      }

      if (data.menu) {
        setMenu({
          entradas: data.menu.entradas || [],
          pratoPrincipal: data.menu.pratoPrincipal || [],
          sobremesas: data.menu.sobremesas || [],
        });
      }

      setSuccess(`"${data.item?.name || name.trim()}" added to the menu!`);
      setName("");
      setPrice("");
    } catch {
      setError("Could not connect to the backend on port 3000.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="row g-4">
      <div className="col-md-5">
        <div className="card shadow-sm">
          <div className="card-body">
            <h1 className="h4 mb-3">Add Menu Item</h1>

            {error && (
              <div className="alert alert-danger py-2 small" role="alert">
                {error}
              </div>
            )}

            {success && (
              <div className="alert alert-success py-2 small" role="alert">
                {success}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label htmlFor="menu-category" className="form-label">
                  Category
                </label>
                <select
                  id="menu-category"
                  className="form-select"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {CATEGORY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mb-3">
                <label htmlFor="menu-name" className="form-label">
                  Dish Name
                </label>
                <input
                  id="menu-name"
                  type="text"
                  className="form-control"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Bacalhau à Brás"
                  required
                />
              </div>

              <div className="mb-3">
                <label htmlFor="menu-price" className="form-label">
                  Price (€)
                </label>
                <input
                  id="menu-price"
                  type="number"
                  step="0.01"
                  min="0.01"
                  className="form-control"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="12.50"
                  required
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary w-100"
                disabled={submitting}
              >
                {submitting ? "Adding..." : "Add Dish"}
              </button>
            </form>
          </div>
        </div>
      </div>

      <div className="col-md-7">
        <h2 className="h4 mb-3">Current Menu</h2>
        {loadingMenu ? (
          <p className="text-muted">Loading menu...</p>
        ) : (
          CATEGORY_OPTIONS.map(({ value, label }) => (
            <div key={value} className="mb-3">
              <h3 className="h6 text-uppercase text-muted">{label}</h3>
              {menu[value]?.length === 0 ? (
                <p className="small text-muted">No items yet.</p>
              ) : (
                <ul className="list-group">
                  {menu[value].map((item) => (
                    <li
                      key={item.id}
                      className="list-group-item d-flex justify-content-between align-items-center"
                    >
                      <span>{item.name}</span>
                      <span className="badge bg-secondary rounded-pill">
                        {Number(item.price).toFixed(2)} €
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}