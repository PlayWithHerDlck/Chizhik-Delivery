import { useEffect, useState } from 'react';
import './App.css';
import AuthModal from './Components/AuthModal';
import CartModal from './Components/CartModal';
import Header from './Components/Header';
import OrdersModal from './Components/OrdersModal';
import ProductCard from './Components/ProductCard';
import ProductDetails from './Components/ProductDetails';
import SidebarFilters from './Components/SidebarFilters';

function App() {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [showCart, setShowCart] = useState(false);
  const [showOrders, setShowOrders] = useState(false);
  const [settingsModal, setSettingsModal] = useState({ open: false, tab: 'profile' });
  const [sortOrder, setSortOrder] = useState('default');
  const [selectedBrand, setSelectedBrand] = useState('');

  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('chizhik_theme') || 'light';
  });

  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('chizhik_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [cart, setCart] = useState([]);
  const [city, setCity] = useState('Москва');

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isCreating, setIsCreating] = useState(false);

  const apiUrl = 'http://localhost:5107/api/products';
  const ordersUrl = 'http://localhost:5107/api/orders';
  const reviewsUrl = 'http://localhost:5107/api/reviews';

  useEffect(() => {
    document.body.setAttribute('data-theme', theme);
    localStorage.setItem('chizhik_theme', theme);
  }, [theme]);

  const loadProducts = () => {
    fetch(apiUrl)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setProducts(Array.isArray(data) ? data : []))
      .catch(() => setProducts([]));
  };

  const loadReviews = () => {
    fetch(reviewsUrl)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setReviews(Array.isArray(data) ? data : []))
      .catch(() => setReviews([]));
  };

  const loadOrders = (userId) => {
    if (!userId) {
      setOrders([]);
      return;
    }
    fetch(`${ordersUrl}?userId=${userId}`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setOrders(Array.isArray(data) ? data : []))
      .catch(() => setOrders([]));
  };

  useEffect(() => {
    loadProducts();
    loadReviews();
  }, []);

  useEffect(() => {
    loadOrders(currentUser?.id);
  }, [currentUser]);

  const handleAuthSuccess = (userData) => {
    setCurrentUser(userData);
    localStorage.setItem('chizhik_user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setOrders([]);
    setIsCreating(false);
    localStorage.removeItem('chizhik_user');
  };

  const handleSaveNewProduct = (newProduct) => {
    fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newProduct)
    }).then(() => {
      setIsCreating(false);
      loadProducts();
    });
  };

  const handleUpdateProduct = (updatedProduct) => {
    fetch(`${apiUrl}/${updatedProduct.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedProduct)
    })
      .then((res) => res.json())
      .then((saved) => {
        setSelectedProduct(saved);
        loadProducts();
      });
  };

  const handleDeleteProduct = (id) => {
    fetch(`${apiUrl}/${id}`, {
      method: 'DELETE'
    }).then(() => {
      setSelectedProduct(null);
      loadProducts();
    });
  };

  const handleAddReview = (reviewData) => {
    fetch(reviewsUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(reviewData)
    }).then(() => {
      loadReviews();
    });
  };

  const handleDeleteReview = (reviewId) => {
    fetch(`${reviewsUrl}/${reviewId}`, {
      method: 'DELETE'
    }).then(() => {
      loadReviews();
    });
  };

  const handleCreateOrder = (orderData) => {
    if (!currentUser) {
      setShowCart(false);
      setSettingsModal({ open: true, tab: 'profile' });
      return false;
    }

    fetch(ordersUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...orderData,
        userId: currentUser.id
      })
    }).then(() => {
      loadOrders(currentUser.id);
    });

    return true;
  };

  const handlePickupOrder = (orderId) => {
    fetch(`${ordersUrl}/${orderId}/pickup`, {
      method: 'PUT'
    }).then(() => {
      loadOrders(currentUser?.id);
    });
  };

  const handleOpenProductFromOrder = (productId, fallbackItem) => {
    const found = products.find((p) => p.id === productId);
    setIsCreating(false);
    if (found) {
      setSelectedProduct(found);
    } else {
      setSelectedProduct({
        id: productId,
        brand: fallbackItem.brand,
        name: fallbackItem.name,
        price: fallbackItem.price,
        imageUrl: fallbackItem.imageUrl,
        description: 'Этот товар был снят с продажи после оформления заказа.'
      });
    }
  };

  const handleAddToCart = (product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const handleRemoveFromCart = (productId) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === productId ? { ...item, quantity: item.quantity - 1 } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const getProductQuantity = (productId) => {
    const found = cart.find((item) => item.id === productId);
    return found ? found.quantity : 0;
  };

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const activeOrdersCount = orders.filter((o) => !o.isPickedUp).length;

  const handleChangeCity = () => {
    const newCity = prompt('Введите ваш город:', city);
    if (newCity) setCity(newCity);
  };

  const filteredProducts = products
    .filter((item) => {
      const matchesSearch =
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.brand && item.brand.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesBrand = selectedBrand
        ? (item.brand || 'Чижик') === selectedBrand
        : true;
      return matchesSearch && matchesBrand;
    })
    .sort((a, b) => {
      if (sortOrder === 'asc') return a.price - b.price;
      if (sortOrder === 'desc') return b.price - a.price;
      return 0;
    });

  return (
    <div>
      <Header
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        showFilters={showFilters}
        setShowFilters={setShowFilters}
        cartCount={totalCartCount}
        onOpenCart={() => setShowCart(true)}
        currentUser={currentUser}
        onOpenSettings={(tab) => setSettingsModal({ open: true, tab })}
        onLogout={handleLogout}
        city={city}
        onChangeCity={handleChangeCity}
        onOpenCreate={() => {
          setSelectedProduct(null);
          setIsCreating(true);
        }}
        activeOrdersCount={activeOrdersCount}
        onOpenOrders={() => setShowOrders(true)}
      />

      <SidebarFilters
        isOpen={showFilters}
        onClose={() => setShowFilters(false)}
        sortOrder={sortOrder}
        setSortOrder={setSortOrder}
        products={products}
        selectedBrand={selectedBrand}
        setSelectedBrand={setSelectedBrand}
      />

      <CartModal
        isOpen={showCart}
        onClose={() => setShowCart(false)}
        cart={cart}
        onAdd={handleAddToCart}
        onRemove={handleRemoveFromCart}
        onClearCart={() => setCart([])}
        onCreateOrder={handleCreateOrder}
        onOpenOrders={() => setShowOrders(true)}
        city={city}
      />

      <OrdersModal
        isOpen={showOrders}
        onClose={() => setShowOrders(false)}
        orders={orders}
        onPickupOrder={handlePickupOrder}
        onOpenProductById={handleOpenProductFromOrder}
      />

      <AuthModal
        key={currentUser?.id || 'guest'}
        isOpen={settingsModal.open}
        initialTab={settingsModal.tab}
        onClose={() => setSettingsModal({ ...settingsModal, open: false })}
        currentUser={currentUser}
        onAuthSuccess={handleAuthSuccess}
        onLogout={handleLogout}
        theme={theme}
        setTheme={setTheme}
      />

      <main className="container">
        {selectedProduct || isCreating ? (
          <ProductDetails
            product={selectedProduct}
            reviews={reviews}
            currentUser={currentUser}
            onOpenAuth={() => setSettingsModal({ open: true, tab: 'profile' })}
            onAddReview={handleAddReview}
            onDeleteReview={handleDeleteReview}
            quantity={selectedProduct ? getProductQuantity(selectedProduct.id) : 0}
            isCreating={isCreating}
            isAdmin={Boolean(currentUser?.isAdmin)}
            onClose={() => {
              setSelectedProduct(null);
              setIsCreating(false);
            }}
            onAddToCart={handleAddToCart}
            onRemoveFromCart={handleRemoveFromCart}
            onSaveNew={handleSaveNewProduct}
            onUpdateProduct={handleUpdateProduct}
            onDeleteProduct={handleDeleteProduct}
          />
        ) : (
          <div className="products-grid">
            {filteredProducts.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                reviews={reviews}
                quantity={getProductQuantity(item.id)}
                onAddToCart={handleAddToCart}
                onRemoveFromCart={handleRemoveFromCart}
                onOpenDetails={(item) => setSelectedProduct(item)}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default App;