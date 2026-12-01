// TrendZone - React 18 Application (Pure React.js + JavaScript)

const { useState, useEffect } = React;

function App() {
  // State variables
  const [products, setProducts] = useState(PRODUCTS);
  const [cart, setCart] = useState(() => {
    const saved = localStorage.getItem("tz_cart");
    return saved ? JSON.parse(saved) : [];
  });
  const [wishlist, setWishlist] = useState(() => {
    const saved = localStorage.getItem("tz_wishlist");
    return saved ? JSON.parse(saved) : [];
  });
  const [category, setCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("default");
  
  // Modals state
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [orderConfirmed, setOrderConfirmed] = useState(null);

  // Sync with LocalStorage
  useEffect(() => {
    localStorage.setItem("tz_cart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem("tz_wishlist", JSON.stringify(wishlist));
  }, [wishlist]);

  // Cart operations
  const addToCart = (product) => {
    setCart(prevCart => {
      const existing = prevCart.find(item => item.id === product.id);
      if (existing) {
        return prevCart.map(item =>
          item.id === product.id ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [...prevCart, { ...product, qty: 1 }];
    });
    setIsCartOpen(true);
  };

  const updateCartQty = (id, delta) => {
    setCart(prevCart => {
      return prevCart
        .map(item => {
          if (item.id === id) {
            const newQty = item.qty + delta;
            return newQty > 0 ? { ...item, qty: newQty } : null;
          }
          return item;
        })
        .filter(Boolean);
    });
  };

  const removeFromCart = (id) => {
    setCart(prevCart => prevCart.filter(item => item.id !== id));
  };

  // Wishlist toggle
  const toggleWishlist = (product) => {
    setWishlist(prev => {
      const exists = prev.find(item => item.id === product.id);
      if (exists) {
        return prev.filter(item => item.id !== product.id);
      }
      return [...prev, product];
    });
  };

  // Filter & Sort products
  const filteredProducts = products
    .filter(p => {
      const matchesCat = category === "all" || p.category === category;
      const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            p.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCat && matchesSearch;
    })
    .sort((a, b) => {
      if (sortBy === "price-low") return a.price - b.price;
      if (sortBy === "price-high") return b.price - a.price;
      if (sortBy === "rating") return b.rating - a.rating;
      return 0;
    });

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  return (
    <div>
      {/* 1. Navigation Bar */}
      <nav className="navbar">
        <div className="nav-container">
          <div className="logo" onClick={() => { setCategory("all"); setSearchQuery(""); }}>
            🛍️ Trend<span>Zone</span>
          </div>

          <div className="search-bar">
            <input
              type="text"
              placeholder="Search clothes, shoes, bags..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="nav-actions">
            <button className="nav-btn" onClick={() => setIsWishlistOpen(true)}>
              ❤️ Wishlist <span className="badge">{wishlist.length}</span>
            </button>
            <button className="nav-btn" onClick={() => setIsCartOpen(true)}>
              🛒 Cart <span className="badge">{cartCount}</span>
            </button>
          </div>
        </div>
      </nav>

      {/* 2. Hero Banner */}
      <section className="hero">
        <div className="hero-content">
          <h1>Upgrade Your Style with TrendZone</h1>
          <p>Discover the latest fashion trends, comfortable footwear, and premium accessories with guaranteed best quality.</p>
          <button className="hero-btn" onClick={() => window.scrollTo({ top: 350, behavior: 'smooth' })}>
            Explore Collection ↓
          </button>
        </div>
      </section>

      {/* 3. Main Product Area */}
      <main className="main-container">
        {/* Controls: Category Pills & Sorting */}
        <div className="controls-bar">
          <div className="category-pills">
            {[
              { id: "all", label: "All Items" },
              { id: "women", label: "👗 Women" },
              { id: "men", label: "👔 Men" },
              { id: "shoes", label: "👟 Footwear" },
              { id: "accessories", label: "👜 Accessories" }
            ].map(cat => (
              <button
                key={cat.id}
                className={`pill-btn ${category === cat.id ? "active" : ""}`}
                onClick={() => setCategory(cat.id)}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div>
            <select
              className="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="default">Sort: Featured</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div style={{ textAlign: "center", padding: "50px", color: "#64748b" }}>
            <h3>No products found!</h3>
            <p>Try searching for something else or clearing filters.</p>
          </div>
        ) : (
          <div className="product-grid">
            {filteredProducts.map(product => {
              const isFav = wishlist.some(item => item.id === product.id);
              return (
                <div key={product.id} className="product-card">
                  <div className="card-img-wrapper">
                    <img src={product.image} alt={product.name} />
                    {product.badge && <span className="product-badge">{product.badge}</span>}
                    <button
                      className="wishlist-toggle"
                      onClick={() => toggleWishlist(product)}
                      title="Add to wishlist"
                    >
                      {isFav ? "❤️" : "🤍"}
                    </button>
                  </div>

                  <div className="card-body">
                    <div className="product-category">{product.categoryLabel}</div>
                    <h3 className="product-title">{product.name}</h3>
                    <div className="rating">
                      ⭐ {product.rating} <span>({product.reviewsCount})</span>
                    </div>

                    <div className="price-row">
                      <span className="current-price">₹{product.price}</span>
                      <span className="original-price">₹{product.originalPrice}</span>
                    </div>

                    <div className="card-actions">
                      <button className="btn-add-cart" onClick={() => addToCart(product)}>
                        Add to Cart
                      </button>
                      <button className="btn-quick-view" onClick={() => setSelectedProduct(product)}>
                        View
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* 4. Quick View Product Modal */}
      {selectedProduct && (
        <div className="overlay" onClick={() => setSelectedProduct(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setSelectedProduct(null)}>✕</button>
            <div className="modal-grid">
              <img src={selectedProduct.image} alt={selectedProduct.name} className="modal-img" />
              <div>
                <span className="product-category">{selectedProduct.categoryLabel}</span>
                <h2 style={{ marginBottom: "8px" }}>{selectedProduct.name}</h2>
                <div className="rating" style={{ marginBottom: "12px" }}>
                  ⭐ {selectedProduct.rating} ({selectedProduct.reviewsCount} reviews)
                </div>
                <div className="price-row" style={{ marginBottom: "15px" }}>
                  <span className="current-price" style={{ fontSize: "24px" }}>₹{selectedProduct.price}</span>
                  <span className="original-price">₹{selectedProduct.originalPrice}</span>
                </div>
                <p style={{ color: "#475569", marginBottom: "15px", fontSize: "14px" }}>
                  {selectedProduct.description}
                </p>
                <ul style={{ paddingLeft: "20px", marginBottom: "20px", fontSize: "13px", color: "#334155" }}>
                  {selectedProduct.features.map((feat, idx) => (
                    <li key={idx} style={{ marginBottom: "4px" }}>{feat}</li>
                  ))}
                </ul>
                <button
                  className="btn-checkout"
                  onClick={() => {
                    addToCart(selectedProduct);
                    setSelectedProduct(null);
                  }}
                >
                  Add to Cart 🛒
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 5. Cart Drawer */}
      {isCartOpen && (
        <div className="overlay" onClick={() => setIsCartOpen(false)}>
          <div className="cart-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-header">
              <h3>Shopping Cart ({cartCount})</h3>
              <button className="modal-close" onClick={() => setIsCartOpen(false)} style={{ position: "static" }}>✕</button>
            </div>

            <div className="drawer-body">
              {cart.length === 0 ? (
                <div style={{ textAlign: "center", marginTop: "40px", color: "#64748b" }}>
                  <p style={{ fontSize: "40px" }}>🛍️</p>
                  <p>Your cart is empty!</p>
                </div>
              ) : (
                cart.map(item => (
                  <div key={item.id} className="cart-item">
                    <img src={item.image} alt={item.name} className="cart-item-img" />
                    <div className="cart-item-info">
                      <div className="cart-item-title">{item.name}</div>
                      <div className="cart-item-price">₹{item.price}</div>
                      <div className="qty-controls">
                        <button className="qty-btn" onClick={() => updateCartQty(item.id, -1)}>-</button>
                        <span>{item.qty}</span>
                        <button className="qty-btn" onClick={() => updateCartQty(item.id, 1)}>+</button>
                        <button className="btn-remove" onClick={() => removeFromCart(item.id)}>Remove</button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="drawer-footer">
                <div className="total-row">
                  <span>Total Amount:</span>
                  <span style={{ color: "var(--primary)" }}>₹{cartTotal}</span>
                </div>
                <button
                  className="btn-checkout"
                  onClick={() => {
                    setIsCartOpen(false);
                    setIsCheckoutOpen(true);
                  }}
                >
                  Proceed to Checkout →
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 6. Wishlist Modal */}
      {isWishlistOpen && (
        <div className="overlay" onClick={() => setIsWishlistOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setIsWishlistOpen(false)}>✕</button>
            <h2 style={{ marginBottom: "20px" }}>My Wishlist ({wishlist.length})</h2>
            {wishlist.length === 0 ? (
              <p style={{ color: "#64748b", textAlign: "center", padding: "20px" }}>No items in wishlist yet! ❤️</p>
            ) : (
              <div>
                {wishlist.map(item => (
                  <div key={item.id} className="cart-item">
                    <img src={item.image} alt={item.name} className="cart-item-img" />
                    <div className="cart-item-info">
                      <div className="cart-item-title">{item.name}</div>
                      <div className="cart-item-price">₹{item.price}</div>
                    </div>
                    <button
                      className="btn-add-cart"
                      style={{ padding: "6px 12px", height: "fit-content", alignSelf: "center" }}
                      onClick={() => {
                        addToCart(item);
                        toggleWishlist(item);
                      }}
                    >
                      Move to Cart
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 7. Checkout Modal */}
      {isCheckoutOpen && (
        <div className="overlay" onClick={() => setIsCheckoutOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: "500px" }}>
            <button className="modal-close" onClick={() => setIsCheckoutOpen(false)}>✕</button>
            <h2 style={{ marginBottom: "16px" }}>Checkout</h2>
            <form onSubmit={(e) => {
              e.preventDefault();
              setOrderConfirmed({
                id: "ORD-" + Math.floor(100000 + Math.random() * 900000),
                total: cartTotal
              });
              setCart([]);
              setIsCheckoutOpen(false);
            }}>
              <input type="text" className="form-input" placeholder="Full Name" required />
              <input type="email" className="form-input" placeholder="Email Address" required />
              <input type="text" className="form-input" placeholder="Mobile Number" required />
              <textarea className="form-input" placeholder="Delivery Address" rows="3" required></textarea>

              <div style={{ margin: "15px 0", fontSize: "14px" }}>
                <strong>Payment Method:</strong>
                <div style={{ marginTop: "8px" }}>
                  <label style={{ marginRight: "15px" }}><input type="radio" name="pay" defaultChecked /> Cash on Delivery (COD)</label>
                  <label><input type="radio" name="pay" /> UPI / Cards</label>
                </div>
              </div>

              <div className="total-row" style={{ marginTop: "20px" }}>
                <span>Order Total:</span>
                <span>₹{cartTotal}</span>
              </div>

              <button type="submit" className="btn-checkout">Confirm Order 🎉</button>
            </form>
          </div>
        </div>
      )}

      {/* 8. Order Success Modal */}
      {orderConfirmed && (
        <div className="overlay">
          <div className="modal-card" style={{ maxWidth: "450px", textAlign: "center", padding: "40px 20px" }}>
            <div style={{ fontSize: "50px", marginBottom: "15px" }}>🎉</div>
            <h2 style={{ color: "var(--success)", marginBottom: "10px" }}>Order Placed Successfully!</h2>
            <p style={{ color: "#64748b", marginBottom: "15px" }}>Thank you for shopping with TrendZone!</p>
            <p style={{ background: "var(--gray-light)", padding: "10px", borderRadius: "6px", fontWeight: "bold" }}>
              Order ID: {orderConfirmed.id} | Amount: ₹{orderConfirmed.total}
            </p>
            <button
              className="btn-checkout"
              style={{ marginTop: "25px", maxWidth: "200px" }}
              onClick={() => setOrderConfirmed(null)}
            >
              Continue Shopping
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// Render React App to DOM
const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App />);
