const STATUS_BADGES = {
  pendente: "bg-warning text-dark",
  "em confecção": "bg-info text-dark",
  entregue: "bg-success",
};

const STATUS_OPTIONS = ["pendente", "em confecção", "entregue"];

// Utilizar componentes e props: 3v
export default function OrderCard({ order, onStatusChange, updatingId }) {
  const isUpdating = updatingId === order.id;

  return (
    <div className="card shadow-sm h-100">
      <div className="card-body d-flex flex-column justify-content-between">
        <div>
          <div className="d-flex justify-content-between align-items-center mb-2">
            <h5 className="card-title mb-0">
              Order #{order.id} — {order.customerName}
            </h5>
            <span
              className={`badge ${STATUS_BADGES[order.status] || "bg-secondary"}`}
            >
              {order.status}
            </span>
          </div>

          <ul className="list-group list-group-flush mb-3">
            {order.items?.map((item, idx) => (
              <li
                key={`${order.id}-${item.id}-${idx}`}
                className="list-group-item px-0 py-1 d-flex justify-content-between small"
              >
                <span>{item.name}</span>
                <span>{Number(item.price).toFixed(2)} €</span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="small text-muted mb-1">Update status:</p>
          <div className="btn-group btn-group-sm w-100" role="group">
            {STATUS_OPTIONS.map((status) => (
              <button
                key={status}
                type="button"
                className={`btn ${
                  order.status === status ? "btn-dark" : "btn-outline-dark"
                }`}
                disabled={isUpdating || order.status === status}
                onClick={() => onStatusChange(order.id, status)}
              >
                {status}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}