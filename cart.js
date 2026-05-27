// Cart Management Client Script
const API_BASE = 'http://localhost:8080/api';

// DOM Elements
const cartList = document.getElementById('cart-list');
const cartBadge = document.getElementById('cart-badge');
const cartLayoutContainer = document.getElementById('cart-layout-container');
const cartSummaryPanel = document.getElementById('cart-summary-panel');

// Summary fields
const summaryItemsCount = document.getElementById('summary-items-count');
const summaryItemsSubtotal = document.getElementById('summary-items-subtotal');
const summaryTotal = document.getElementById('summary-total');
const checkoutBtn = document.getElementById('checkout-btn');

let cartItems = [];

// Initialize Cart Page
document.addEventListener('DOMContentLoaded', () => {
  fetchCart();
  setupEventListeners();
});

// Setup click listeners for cart options
function setupEventListeners() {
  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', handleCheckout);
  }
}

// Fetch all cart entries from the server registry
async function fetchCart() {
  try {
    const response = await fetch(`${API_BASE}/cart`);
    if (!response.ok) {
      throw new Error(`HTTP error fetching cart: ${response.status}`);
    }
    cartItems = await response.json();
    renderCart();
  } catch (error) {
    console.error('Failed to load cart contents:', error);
    if (cartList) {
      cartList.innerHTML = `
        <div class="cart-empty-state">
          <div class="cart-empty-icon">⚠️</div>
          <p class="cart-empty-text">Failed to connect to the server. Please verify the backend is running.</p>
          <button class="btn btn-outline" onclick="fetchCart()">Reload Cart</button>
        </div>`;
    }
  }
}

// Render cart list and calculate totals
function renderCart() {
  if (!cartList) return;
  cartList.innerHTML = '';

  // Calculate stats
  const totalItemCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = cartItems.reduce((acc, item) => acc + (item.book.price * item.quantity), 0);

  // Update badges and panels
  updateCartBadge(totalItemCount);
  updateSummary(totalItemCount, subtotal);

  if (cartItems.length === 0) {
    // Show empty cart view
    cartList.innerHTML = `
      <div class="cart-empty-state">
        <div class="cart-empty-icon"><i data-lucide="shopping-bag" style="width: 48px; height: 48px;"></i></div>
        <h3>Your cart is empty</h3>
        <p class="cart-empty-text">Looks like you haven't added anything to your cart yet.</p>
        <a href="index.html" class="btn btn-primary">Start Shopping</a>
      </div>`;
    
    if (checkoutBtn) {
      checkoutBtn.disabled = true;
      checkoutBtn.style.opacity = '0.5';
      checkoutBtn.style.cursor = 'not-allowed';
    }
    
    // Re-initialize Lucide for empty state icon
    if (window.lucide) {
      window.lucide.createIcons();
    }
    return;
  }

  // Active items inside cart
  if (checkoutBtn) {
    checkoutBtn.disabled = false;
    checkoutBtn.style.opacity = '1';
    checkoutBtn.style.cursor = 'pointer';
  }

  cartItems.forEach(item => {
    const book = item.book;
    const coverIdx = (book.id % 4) + 1;
    const itemSubtotal = book.price * item.quantity;

    const row = document.createElement('div');
    row.className = 'cart-row';
    row.innerHTML = `
      <div class="cart-item-details">
        <div class="cart-item-cover cover-gradient-${coverIdx}">
          <span>${escapeHTML(book.title)}</span>
        </div>
        <div class="cart-item-text">
          <span class="cart-item-title">${escapeHTML(book.title)}</span>
          <span class="cart-item-author">${escapeHTML(book.author)}</span>
          <button class="remove-btn" onclick="removeItem(${book.id})">
            <i data-lucide="trash-2" style="width: 14px; height: 14px;"></i>
            Remove
          </button>
        </div>
      </div>
      <div class="cart-item-price">$${book.price.toFixed(2)}</div>
      <div class="quantity-control">
        <span class="qty-val">${item.quantity}</span>
      </div>
      <div class="cart-item-subtotal">$${itemSubtotal.toFixed(2)}</div>
    `;
    cartList.appendChild(row);
  });

  // Re-run Lucide icons initializer
  if (window.lucide) {
    window.lucide.createIcons();
  }
}

// Update badges on page load and shifts
function updateCartBadge(count) {
  if (cartBadge) {
    cartBadge.textContent = count;
    cartBadge.style.display = count > 0 ? 'inline-block' : 'none';
  }
}

// Update the summary panel side card
function updateSummary(count, subtotal) {
  if (summaryItemsCount) summaryItemsCount.textContent = count;
  if (summaryItemsSubtotal) summaryItemsSubtotal.textContent = `$${subtotal.toFixed(2)}`;
  if (summaryTotal) summaryTotal.textContent = `$${subtotal.toFixed(2)}`;
}

// Remove item from cart registry on backend
async function removeItem(bookId) {
  try {
    const response = await fetch(`${API_BASE}/cart/${bookId}`, {
      method: 'DELETE'
    });

    if (!response.ok) {
      throw new Error(`Failed to remove book ${bookId} from cart`);
    }

    cartItems = await response.json();
    renderCart();
  } catch (error) {
    console.error('Failed to remove item:', error);
    alert('Failed to remove item. Please check backend connection.');
  }
}

// Perform checkout operations
async function handleCheckout() {
  if (cartItems.length === 0) return;

  try {
    // Show loading style
    checkoutBtn.disabled = true;
    checkoutBtn.textContent = 'Processing...';

    const response = await fetch(`${API_BASE}/checkout`, {
      method: 'POST'
    });

    if (!response.ok) {
      throw new Error('Checkout operation failed.');
    }

    const data = await response.json();
    
    // Alert confirming checkout
    alert(data.message || 'Order confirmed successfully! Thank you for shopping with us.');
    
    // Reset state and reload
    cartItems = [];
    renderCart();

    // Redirect to home page
    window.location.href = 'index.html';

  } catch (error) {
    console.error('Error during checkout:', error);
    alert('Unable to process checkout. Ensure the server is online.');
    
    // Re-enable button
    checkoutBtn.disabled = false;
    checkoutBtn.textContent = 'Proceed to Checkout';
  }
}

// Simple HTML escaping to protect against XSS
function escapeHTML(str) {
  return str.replace(/[&<>'"]/g, 
    tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag)
  );
}
