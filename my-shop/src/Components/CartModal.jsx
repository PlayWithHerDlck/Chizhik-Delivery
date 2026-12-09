import { useState } from 'react';
import './CartModal.css';

function CartModal({
  isOpen,
  onClose,
  cart,
  onAdd,
  onRemove,
  onClearCart,
  onCreateOrder,
  onOpenOrders,
  city
}) {
  const [orderSuccess, setOrderSuccess] = useState(false);

  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleCheckout = () => {
    const itemsData = cart.map((i) => ({
      productId: i.id,
      name: i.name,
      brand: i.brand || 'Чижик',
      price: i.price,
      quantity: i.quantity,
      imageUrl: i.imageUrl || ''
    }));

    const isCreated = onCreateOrder({
      city,
      totalPrice,
      itemsSummary: JSON.stringify(itemsData)
    });

    if (isCreated) {
      onClearCart();
      setOrderSuccess(true);
    }
  };

  const handleCloseCart = () => {
    setOrderSuccess(false);
    onClose();
  };

  const handleGoToOrders = () => {
    setOrderSuccess(false);
    onClose();
    onOpenOrders();
  };

  return (
    <>
      {isOpen && <div className="cart-backdrop" onClick={handleCloseCart} />}

      <aside className={`cart-drawer ${isOpen ? 'open' : ''}`}>
        <div className="cart-header">
          <h3>Корзина {totalCount > 0 && `(${totalCount})`}</h3>
          <button className="cart-close" onClick={handleCloseCart}>
            ✕
          </button>
        </div>

        {orderSuccess ? (
          <div className="cart-success">
            <div className="success-icon">✅</div>
            <h4>Заказ оформлен!</h4>
            <p>Курьер Чижика уже начал собирать ваши продукты.</p>

            <div className="success-actions">
              <button className="checkout-btn" onClick={handleGoToOrders}>
                📦 Перейти в мои заказы
              </button>
              <button className="continue-btn" onClick={handleCloseCart}>
                Продолжить покупки
              </button>
            </div>
          </div>
        ) : cart.length === 0 ? (
          <div className="cart-empty">
            <div className="empty-icon">🛒</div>
            <h4>В корзине пока пусто</h4>
            <p>Добавьте свежие продукты из каталога, чтобы оформить доставку.</p>
          </div>
        ) : (
          <>
            <div className="cart-items-list">
              {cart.map((item) => (
                <div key={item.id} className="cart-item">
                  <div className="cart-item-img">
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt={item.name} />
                    ) : (
                      <span>📦</span>
                    )}
                  </div>

                  <div className="cart-item-info">
                    <div className="cart-item-title">{item.name}</div>
                    <div className="cart-item-price">{item.price * item.quantity} ₽</div>
                  </div>

                  <div className="cart-item-qty">
                    <button onClick={() => onRemove(item.id)}>−</button>
                    <span>{item.quantity}</span>
                    <button onClick={() => onAdd(item)}>+</button>
                  </div>
                </div>
              ))}
            </div>

            <div className="cart-footer">
              <div className="cart-delivery-info">
                <span>Доставка ({city})</span>
                <span className="free-tag">Бесплатно</span>
              </div>
              <div className="cart-total-row">
                <span>Итого к оплате:</span>
                <span className="cart-total-price">{totalPrice} ₽</span>
              </div>
              <button className="checkout-btn" onClick={handleCheckout}>
                Оформить заказ · {totalPrice} ₽
              </button>
            </div>
          </>
        )}
      </aside>
    </>
  );
}

export default CartModal;
