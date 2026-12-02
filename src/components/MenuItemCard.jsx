import { memo } from "react";

function MenuItemCard({ item, onAdd }) {
    const available = item.available !== false;

    return (
        <article className="card menu-card">
            {item.photoUrl ? (
                <img className="photo" src={item.photoUrl} />
            ) : (
                <div className="thumb" aria-hidden="true">
                    {item.name.charAt(0)}
                </div>
            )}

            <p className="tag">{item.category}</p>
            <h3>{item.name}</h3>
            <p className="muted">{item.description}</p>
            <p className="price">RM {item.price.toFixed(2)}</p>
            <button
                className="btn"
                disabled={!available}
                onClick={() => onAdd(item)}
            >
                {available ? "Add to cart" : "Sold out"}
            </button>
        </article>
    );
}

export default memo(MenuItemCard);