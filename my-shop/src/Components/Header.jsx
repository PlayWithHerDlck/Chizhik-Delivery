import { useState } from 'react';
import './Header.css';

function Header({
  searchQuery,
  setSearchQuery,
  showFilters,
  setShowFilters,
  cartCount,
  onOpenCart,
  currentUser,
  onOpenSettings,
  onLogout,
  city,
  onChangeCity,
  onOpenCreate,
  activeOrdersCount,
  onOpenOrders
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleProfileClick = () => {
    if (!currentUser) {
      onOpenSettings('profile');
    } else {
      setMenuOpen(!menuOpen);
    }
  };

  return (
    <header className="header">
      <div className="logo-block" onClick={() => setSearchQuery('')}>
        <div className="logo-avatar">
          <svg viewBox="0 0 64 64" width="42" height="42">
            <circle cx="32" cy="36" r="20" fill="#ffdd00" />
            <circle cx="32" cy="24" r="14" fill="#ffdd00" />
            <path d="M18 34 Q10 40 16 48 Q22 44 22 36 Z" fill="#f5b800" />
            <path d="M46 34 Q54 40 48 48 Q42 44 42 36 Z" fill="#f5b800" />
            <circle cx="27" cy="21" r="2.5" fill="#1a1a1a" />
            <circle cx="37" cy="21" r="2.5" fill="#1a1a1a" />
            <polygon points="32,25 28,30 36,30" fill="#f97316" />
          </svg>
        </div>
        <div className="logo-text">
          Чижик<br />Доставка
        </div>
      </div>

      <button
        className="filter-btn"
        onClick={() => setShowFilters(!showFilters)}
        title="Каталог и фильтры"
      >
        <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round">
          <line x1="3" y1="6" x2="21" y2="6" />
          <line x1="3" y1="12" x2="21" y2="12" />
          <line x1="3" y1="18" x2="21" y2="18" />
        </svg>
      </button>

      <div className="search-box">
        <input
          type="text"
          className="search-input"
          placeholder="Найти продукты, напитки, товары для дома..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="nav-actions">
        <button className="nav-item" onClick={onChangeCity}>
          <div className="nav-icon">📍</div>
          <span>{city}</span>
        </button>

        <button className="nav-item" onClick={onOpenCart}>
          <div className="nav-icon">🛒</div>
          <span>Корзина</span>
          {cartCount > 0 && <span className="badge">{cartCount}</span>}
        </button>

        <button className="nav-item" onClick={() => onOpenSettings('appearance')}>
          <div className="nav-icon">⚙️</div>
          <span>Настройки</span>
        </button>

        <div className="account-wrapper">
          <button
            className={`account-card ${currentUser?.isAdmin ? 'active' : ''}`}
            onClick={handleProfileClick}
          >
            <div className="account-avatar">
              {currentUser ? currentUser.avatar : '🔒'}
            </div>
            <div className="account-info">
              <span className="account-name">
                {currentUser ? currentUser.displayName : 'Войти в аккаунт'}
              </span>
              <span className="account-sub">
                {!currentUser
                  ? 'Вход и регистрация'
                  : activeOrdersCount > 0
                    ? `Активных заказов: ${activeOrdersCount}`
                    : currentUser.isAdmin
                      ? 'Администратор'
                      : 'Покупатель'}
              </span>
            </div>
            {currentUser && (
              <span className={`account-arrow ${menuOpen ? 'open' : ''}`}>▼</span>
            )}
          </button>

          {currentUser && menuOpen && (
            <div className="account-dropdown">
              <div className="dropdown-title">Меню профиля</div>

              <button
                className="dropdown-item"
                onClick={() => {
                  onOpenOrders();
                  setMenuOpen(false);
                }}
              >
                <span>📦</span>
                <div>
                  <div className="dropdown-item-main">
                    Мои заказы {activeOrdersCount > 0 && `(${activeOrdersCount})`}
                  </div>
                  <div className="dropdown-item-sub">
                    Отслеживание и история
                  </div>
                </div>
              </button>

              <button
                className="dropdown-item"
                style={{ marginTop: '8px' }}
                onClick={() => {
                  onOpenSettings('profile');
                  setMenuOpen(false);
                }}
              >
                <span>⚙️</span>
                <div>
                  <div className="dropdown-item-main">Общие настройки</div>
                  <div className="dropdown-item-sub">
                    Профиль, аватарка и тема
                  </div>
                </div>
              </button>

              {currentUser.isAdmin && (
                <button
                  className="dropdown-item"
                  style={{ marginTop: '8px' }}
                  onClick={() => {
                    onOpenCreate();
                    setMenuOpen(false);
                  }}
                >
                  <span>➕</span>
                  <div>
                    <div className="dropdown-item-main">Добавить товар</div>
                    <div className="dropdown-item-sub">
                      Открыть конструктор карточки
                    </div>
                  </div>
                </button>
              )}

              <button
                className="dropdown-item"
                style={{ marginTop: '8px' }}
                onClick={() => {
                  onLogout();
                  setMenuOpen(false);
                }}
              >
                <span>🚪</span>
                <div>
                  <div className="dropdown-item-main">Сменить / Выйти</div>
                  <div className="dropdown-item-sub">
                    Выйти из «{currentUser.login}»
                  </div>
                </div>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;
