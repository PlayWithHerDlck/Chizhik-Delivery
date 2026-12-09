import { useState } from 'react';
import './ProductDetails.css';
import ProductReviews from './ProductReviews';

function ProductDetails({
  product,
  reviews = [],
  currentUser,
  onOpenAuth,
  onAddReview,
  onDeleteReview,
  quantity,
  isCreating,
  isAdmin,
  onClose,
  onAddToCart,
  onRemoveFromCart,
  onSaveNew,
  onUpdateProduct,
  onDeleteProduct
}) {
  const [isEditing, setIsEditing] = useState(false);

  const [name, setName] = useState('');
  const [brand, setBrand] = useState('Чижик');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');

  const isFormMode = isCreating || isEditing;

  const productReviews = !isCreating && product
    ? reviews.filter((r) => r.productId === product.id)
    : [];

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

  const startEditing = () => {
    setBrand(product.brand || 'Чижик');
    setName(product.name || '');
    setPrice(product.price);
    setDescription(product.description || '');
    setImageUrl(product.imageUrl || '');
    setIsEditing(true);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setImageUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name || !price) return;

    const preparedData = {
      id: product?.id,
      brand: brand.trim() || 'Чижик',
      name: name.trim(),
      price: Number(price),
      description: description || 'Описание товара пока не добавлено.',
      imageUrl
    };

    if (isEditing) {
      onUpdateProduct(preparedData);
      setIsEditing(false);
    } else {
      onSaveNew(preparedData);
    }
  };

  const handleDeleteClick = () => {
    if (window.confirm(`Удалить товар «${product.name}» из базы данных?`)) {
      onDeleteProduct(product.id);
    }
  };

  return (
    <div className="details-page">
      <div className="details-top-bar">
        <button className="back-btn" onClick={onClose}>
          ← Назад в каталог
        </button>

        {isAdmin && !isCreating && (
          <div className="admin-top-actions">
            {isEditing ? (
              <button
                className="edit-mode-btn"
                onClick={() => setIsEditing(false)}
              >
                ✕ Отменить редактирование
              </button>
            ) : (
              <button className="edit-mode-btn" onClick={startEditing}>
                ✏️ Изменить
              </button>
            )}

            <button className="delete-mode-btn" onClick={handleDeleteClick}>
              🗑️ Удалить
            </button>
          </div>
        )}
      </div>

      <div className="details-grid">
        <div className="details-image-box">
          {imageUrl || (!isFormMode && product?.imageUrl) ? (
            <img
              src={isFormMode ? imageUrl : product.imageUrl}
              alt={isFormMode ? name : product.name}
            />
          ) : (
            !isFormMode && <span className="no-photo-text">Нет фото</span>
          )}

          {isFormMode && (
            <label className="upload-overlay-btn">
              <span>📁 Выбрать фото с ПК</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                hidden
              />
            </label>
          )}
        </div>

        <div className="details-center">
          {isFormMode ? (
            <>
              <input
                type="text"
                className="edit-brand"
                placeholder="Производитель (например: Светаево)"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
              />
              <input
                type="text"
                className="edit-title"
                placeholder="Введите название товара..."
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <div className="details-rating">
                <span className="star">★</span> <span>Режим редактора</span>
              </div>
              <div className="details-desc-label">Описание</div>
              <textarea
                className="edit-desc"
                placeholder="Напишите состав, вес, срок годности и описание товара..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </>
          ) : (
            <>
              <div className="details-brand">{product.brand || 'Чижик'}</div>
              <h1 className="details-title">{product.name}</h1>
              <div className="details-rating">
                {reviewCount > 0 ? (
                  <>
                    <span className="star">★</span> {avgRating} · <span>{reviewCount} {getWordForm(reviewCount)}</span>
                  </>
                ) : (
                  <span>Пока нет оценок</span>
                )}
              </div>
              <div className="details-desc-label">Описание</div>
              <p className="details-desc">
                {product.description || 'Качественный продукт с быстрой доставкой от Чижика.'}
              </p>
            </>
          )}
        </div>

        <div className="details-buy-card">
          {isFormMode ? (
            <form onSubmit={handleSubmit} className="buy-card-content">
              <div className="price-input-row">
                <input
                  type="number"
                  className="edit-price"
                  placeholder="0"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  required
                />
                <span className="currency-sign">₽</span>
              </div>
              <div className="delivery-hint">
                {isEditing ? 'Редактирование карточки' : 'Предпросмотр карточки в каталоге'}
              </div>
              <button type="submit" className="details-action-btn">
                {isEditing ? '✓ Сохранить изменения' : '✓ Сохранить товар в базу'}
              </button>
            </form>
          ) : (
            <div className="buy-card-content">
              <div className="details-price">{product.price} ₽</div>
              <div className="delivery-hint">Доставка от 30 минут · В наличии</div>

              {quantity > 0 ? (
                <div className="details-qty-controls">
                  <button
                    className="details-qty-btn"
                    onClick={() => onRemoveFromCart(product.id)}
                  >
                    −
                  </button>
                  <span className="details-qty-value">В корзине: {quantity} шт.</span>
                  <button
                    className="details-qty-btn"
                    onClick={() => onAddToCart(product)}
                  >
                    +
                  </button>
                </div>
              ) : (
                <button
                  className="details-action-btn"
                  onClick={() => onAddToCart(product)}
                >
                  🛒 Добавить в корзину
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {!isFormMode && (
        <ProductReviews
          productId={product.id}
          productReviews={productReviews}
          reviewCount={reviewCount}
          currentUser={currentUser}
          isAdmin={isAdmin}
          onOpenAuth={onOpenAuth}
          onAddReview={onAddReview}
          onDeleteReview={onDeleteReview}
        />
      )}
    </div>
  );
}

export default ProductDetails;
