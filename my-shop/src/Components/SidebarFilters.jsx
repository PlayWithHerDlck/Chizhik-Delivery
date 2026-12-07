import { useState } from 'react';
import './SidebarFilters.css';

function SidebarFilters({
  isOpen,
  onClose,
  sortOrder,
  setSortOrder,
  products,
  selectedBrand,
  setSelectedBrand
}) {
  const [brandSearch, setBrandSearch] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  const brandCounts = products.reduce((acc, item) => {
    const brandName = item.brand?.trim() || 'Чижик';
    acc[brandName] = (acc[brandName] || 0) + 1;
    return acc;
  }, {});

  const sortedBrands = Object.entries(brandCounts)
    .map(([name, count]) => ({ name, count }))
    .filter((b) => b.name.toLowerCase().includes(brandSearch.toLowerCase()))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  const handleBrandClick = (brandName) => {
    if (selectedBrand === brandName) {
      setSelectedBrand('');
    } else {
      setSelectedBrand(brandName);
    }
  };

  const handleClosePanel = () => {
    setIsSearchFocused(false);
    setBrandSearch('');
    onClose();
  };

  return (
    <>
      {isOpen && <div className="sidebar-backdrop" onClick={handleClosePanel} />}

      <aside
        className={`sidebar-drawer ${isOpen ? 'open' : ''}`}
        onClick={() => setIsSearchFocused(false)}
      >
        <div className="sidebar-header">
          <h3>Каталог и фильтры</h3>
          <button className="sidebar-close" onClick={handleClosePanel}>
            ✕
          </button>
        </div>

        <div className="sidebar-section">
          <div className="sidebar-label">Сортировка товаров</div>

          <button
            className={`sidebar-btn ${sortOrder === 'default' ? 'active' : ''}`}
            onClick={() => setSortOrder('default')}
          >
            <span>📋</span>
            <span>Все товары (по умолчанию)</span>
          </button>

          <button
            className={`sidebar-btn ${sortOrder === 'asc' ? 'active' : ''}`}
            onClick={() => setSortOrder('asc')}
          >
            <span>📉</span>
            <span>Сначала дешевле</span>
          </button>

          <button
            className={`sidebar-btn ${sortOrder === 'desc' ? 'active' : ''}`}
            onClick={() => setSortOrder('desc')}
          >
            <span>📈</span>
            <span>Сначала дороже</span>
          </button>
        </div>

        <hr className="sidebar-divider" />

        <div
          className="sidebar-section"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="sidebar-label-row">
            <span className="sidebar-label">Производитель</span>
            {selectedBrand && (
              <button
                className="reset-brand-btn"
                onClick={() => setSelectedBrand('')}
              >
                Сбросить
              </button>
            )}
          </div>

          <input
            type="text"
            className="sidebar-search-input"
            placeholder="Поиск производителя..."
            value={brandSearch}
            onFocus={() => setIsSearchFocused(true)}
            onChange={(e) => setBrandSearch(e.target.value)}
          />

          {(isSearchFocused || brandSearch || selectedBrand) && (
            <div className="brands-list">
              {sortedBrands.length > 0 ? (
                sortedBrands.map((b) => (
                  <button
                    key={b.name}
                    className={`brand-item-btn ${selectedBrand === b.name ? 'active' : ''}`}
                    onClick={() => handleBrandClick(b.name)}
                  >
                    <span className="brand-item-name">{b.name}</span>
                    <span className="brand-item-count">{b.count}</span>
                  </button>
                ))
              ) : (
                <div className="no-brands-text">Производитель не найден</div>
              )}
            </div>
          )}
        </div>
      </aside>
    </>
  );
}

export default SidebarFilters;
