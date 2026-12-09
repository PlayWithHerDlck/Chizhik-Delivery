import './ProductCard.css';

function ProductCard({ product, reviews = [], quantity, onAddToCart, onRemoveFromCart, onOpenDetails }) {
  const productReviews = reviews.filter((r) => r.productId === product.id);
  const reviewCount = productReviews.length;
  const avgRating = reviewCount > 0
    ? (productReviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount).toFixed(1).replace('.', ',')
    : null;

  const getWordForm = (n) => {
    const mod10 = n % 10;
    const mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return 'оценка';
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return 'оценки';
    return 'оценок';
  };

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
            {reviewCount > 0 ? (
              <>
                <span className="star">★</span> {avgRating} · <span>{reviewCount} {getWordForm(reviewCount)}</span>
              </>
            ) : (
              <span>Нет оценок</span>
            )}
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
