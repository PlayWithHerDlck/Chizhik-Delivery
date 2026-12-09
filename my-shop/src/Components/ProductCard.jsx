import './ProductCard.css';

function ProductCard({ product, quantity, onAddToCart, onRemoveFromCart, onOpenDetails }) {
  return (
    <div className="product-card" onClick={() => onOpenDetails(product)}>
      <div>
        <div className="product-image">
          {product.imageUrl ? (
            <img src={product.imageUrl} alt={product.name} />
          ) : (
            <span>Нет фото</span>
          )}
        </div>

        <div className="product-info">
          <div className="product-price">{product.price} ₽</div>
          <div className="product-brand">{product.brand || 'Чижик'}</div>
          <div className="product-title">{product.name}</div>
          <div className="product-rating">
            <span className="star">★</span> 4,9 · <span>120 оценок</span>
          </div>
        </div>
      </div>

      {quantity > 0 ? (
        <div className="qty-controls" onClick={(e) => e.stopPropagation()}>
          <button className="qty-btn" onClick={() => onRemoveFromCart(product.id)}>
            −
          </button>
          <span className="qty-value">{quantity} шт.</span>
          <button className="qty-btn" onClick={() => onAddToCart(product)}>
            +
          </button>
        </div>
      ) : (
        <button
          className="add-btn"
          onClick={(e) => {
            e.stopPropagation();
            onAddToCart(product);
          }}
        >
          🛒 В корзину
        </button>
      )}
    </div>
  );
}

export default ProductCard;