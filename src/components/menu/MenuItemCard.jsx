// Utilizar componentes e props: 3v
export default function MenuItemCard({ item, onAdd }) {
  return (
    <div className="card h-100 shadow-sm">
      <div className="card-body d-flex flex-column justify-content-between">
        <div>
          <h5 className="card-title">{item.name}</h5>
          <p className="card-text fw-semibold mb-3">
            {Number(item.price).toFixed(2)} €
          </p>
        </div>
        <button
          type="button"
          className="btn btn-outline-primary btn-sm"
          onClick={() => onAdd(item)}
        >
          Add to Order
        </button>
      </div>
    </div>
  );
}