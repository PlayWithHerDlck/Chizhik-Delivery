import { useEffect, useState } from 'react';
import './App.css';
import Header from './Components/Header';
import ProductCard from './Components/ProductCard';
import ProductDetails from './Components/ProductDetails';
import SidebarFilters from './Components/SidebarFilters';

function App() {
  const [products, setProducts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [sortOrder, setSortOrder] = useState('default');
  const [selectedBrand, setSelectedBrand] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [cart, setCart] = useState([]);
  const [city, setCity] = useState('Москва');

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isCreating, setIsCreating] = useState(false);

  const apiUrl = 'http://localhost:5107/api/products';

  const loadProducts = () => {
    fetch(apiUrl)
      .then((res) => res.json())
      .then((data) => setProducts(data));
  };

  useEffect(() => {
    loadProducts();
  }, []);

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

  const handleAddToCart = (product) => {
    setCart([...cart, product]);
  };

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
        cartCount={cart.length}
        isAdmin={isAdmin}
        setIsAdmin={setIsAdmin}
        city={city}
        onChangeCity={handleChangeCity}
        onOpenCreate={() => {
          setSelectedProduct(null);
          setIsCreating(true);
        }}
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

      <main className="container">
        {selectedProduct || isCreating ? (
          <ProductDetails
            product={selectedProduct}
            isCreating={isCreating}
            isAdmin={isAdmin}
            onClose={() => {
              setSelectedProduct(null);
              setIsCreating(false);
            }}
            onAddToCart={handleAddToCart}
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
                onAddToCart={handleAddToCart}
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
