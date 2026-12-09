import { useEffect, useState } from 'react';
import './OrdersModal.css';

function OrdersModal({ isOpen, onClose, orders, onPickupOrder, onOpenProductById }) {
  const [now, setNow] = useState(Date.now());
  const [selectedOrderId, setSelectedOrderId] = useState(null);

  useEffect(() => {
    if (!isOpen) {
      setSelectedOrderId(null);
      return;
    }
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, [isOpen]);

  if (!isOpen) return null;

  const parseOrderItems = (summary) => {
    try {
      const parsed = JSON.parse(summary);
      if (Array.isArray(parsed)) return parsed;
    } catch {
      return null;
    }
    return null;
  };

  const getOrderStage = (order) => {
    if (order.isPickedUp) {
      return {
        icon: '✅',
        title: 'Получен покупателем',
        sub: 'Заказ завершён',
        progress: 100,
        statusClass: 'completed',
        canPickup: false
      };
    }

    const createdTime = new Date(order.createdAt).getTime();
    const elapsedSec = Math.floor((now - createdTime) / 1000);
    const leftSec = Math.max(0, 30 - elapsedSec);

    if (leftSec > 20) {
      return {
        icon: '📦',
        title: `Сборка заказа (${leftSec} сек.)`,
        sub: 'Собираем продукты на складе',
        progress: ((30 - leftSec) / 30) * 100,
        statusClass: 'active',
        canPickup: false
      };
    }

    if (leftSec > 0) {
      return {
        icon: '🛵',
        title: `Курьер в пути (${leftSec} сек.)`,
        sub: `Доставка в г. ${order.city}`,
        progress: ((30 - leftSec) / 30) * 100,
        statusClass: 'active',
        canPickup: false
      };
    }

    return {
      icon: '🎉',
      title: 'Готово! Заберите заказ',
      sub: 'Курьер ждёт у двери',
      progress: 100,
      statusClass: 'ready',
      canPickup: true
    };
  };

  const selectedOrder = orders.find((o) => o.id === selectedOrderId) || null;

  const renderOrderDetails = (order) => {
    const stage = getOrderStage(order);
    const structuredItems = parseOrderItems(order.itemsSummary);
    const formattedDate = new Date(order.createdAt).toLocaleString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    const totalUnits = structuredItems
      ? structuredItems.reduce((sum, i) => sum + i.quantity, 0)
      : null;

    return (
      <div className="order-details-view">
        <button
          className="orders-back-btn"
          onClick={() => setSelectedOrderId(null)}
        >
          ← Назад ко всем заказам
        </button>

        <div className={`order-card ${stage.statusClass}`}>
          <div className="order-card-top">
            <span className="order-number">Заказ №{order.id}</span>
            <span className="order-price">{order.totalPrice} ₽</span>
          </div>

          <div className="order-meta-grid">
            <div className="order-meta-item">
              <span className="meta-label">Дата оформления</span>
              <span className="meta-value">{formattedDate}</span>
            </div>
            <div className="order-meta-item">
              <span className="meta-label">Адрес доставки</span>
              <span className="meta-value">г. {order.city}</span>
            </div>
            {totalUnits !== null && (
              <div className="order-meta-item">
                <span className="meta-label">Позиций / Товаров</span>
                <span className="meta-value">
                  {structuredItems.length} поз. ({totalUnits} шт.)
                </span>
              </div>
            )}
          </div>

          <div className="order-status-row">
            <span className="order-status-icon">{stage.icon}</span>
            <div className="order-status-info">
              <div className="order-status-title">{stage.title}</div>
              <div className="order-status-sub">{stage.sub}</div>
            </div>

            {stage.canPickup && (
              <button
                className="order-pickup-btn"
                onClick={() => onPickupOrder(order.id)}
              >
                ✓ Забрать заказ
              </button>
            )}
          </div>

          {!order.isPickedUp && (
            <div className="order-progress-bg">
              <div
                className="order-progress-fill"
                style={{ width: `${stage.progress}%` }}
              />
            </div>
          )}
        </div>

        <div className="order-products-heading">Состав заказа</div>

        {structuredItems ? (
          <div className="order-products-list">
            {structuredItems.map((item, idx) => (
              <div
                key={item.productId || idx}
                className="order-product-row"
                onClick={() => {
                  onOpenProductById(item.productId, item);
                  onClose();
                }}
              >
                <div className="order-product-thumb">
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt={item.name} />
                  ) : (
                    <span>📦</span>
                  )}
                </div>

                <div className="order-product-main">
                  <div className="order-product-brand">{item.brand}</div>
                  <div className="order-product-name">{item.name}</div>
                  <div className="order-product-calc">
                    {item.quantity} шт. × {item.price} ₽
                  </div>
                </div>

                <div className="order-product-right">
                  <div className="order-product-sum">
                    {item.price * item.quantity} ₽
                  </div>
                  <span className="order-product-arrow">Открыть →</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="order-items-text">{order.itemsSummary}</div>
        )}
      </div>
    );
  };

  return (
    <div className="orders-backdrop" onClick={onClose}>
      <div className="orders-window" onClick={(e) => e.stopPropagation()}>
        <div className="orders-header">
          <div>
            <h2>{selectedOrder ? `Детали заказа №${selectedOrder.id}` : 'Мои заказы'}</h2>
            <span className="orders-subtitle">
              {selectedOrder
                ? 'Нажмите на товар, чтобы открыть его карточку'
                : 'Нажмите на заказ, чтобы посмотреть состав'}
            </span>
          </div>
          <button className="orders-close" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="orders-body">
          {selectedOrder ? (
            renderOrderDetails(selectedOrder)
          ) : orders.length === 0 ? (
            <div className="orders-empty">
              <div className="orders-empty-icon">🧾</div>
              <h4>Заказов пока нет</h4>
              <p>Оформите первый заказ в корзине, и он появится здесь.</p>
            </div>
          ) : (
            orders.map((order) => {
              const stage = getOrderStage(order);
              const structuredItems = parseOrderItems(order.itemsSummary);
              const shortPreview = structuredItems
                ? structuredItems.map((i) => `${i.name} × ${i.quantity} шт.`).join(', ')
                : order.itemsSummary;

              return (
                <div
                  key={order.id}
                  className={`order-card clickable ${stage.statusClass}`}
                  onClick={() => setSelectedOrderId(order.id)}
                >
                  <div className="order-card-top">
                    <span className="order-number">Заказ №{order.id}</span>
                    <span className="order-price">{order.totalPrice} ₽</span>
                  </div>

                  <div className="order-items-text">{shortPreview}</div>

                  <div className="order-status-row">
                    <span className="order-status-icon">{stage.icon}</span>
                    <div className="order-status-info">
                      <div className="order-status-title">{stage.title}</div>
                      <div className="order-status-sub">{stage.sub}</div>
                    </div>

                    {stage.canPickup ? (
                      <button
                        className="order-pickup-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          onPickupOrder(order.id);
                        }}
                      >
                        ✓ Забрать заказ
                      </button>
                    ) : (
                      <span className="order-open-hint">Подробнее →</span>
                    )}
                  </div>

                  {!order.isPickedUp && (
                    <div className="order-progress-bg">
                      <div
                        className="order-progress-fill"
                        style={{ width: `${stage.progress}%` }}
                      />
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

export default OrdersModal;
