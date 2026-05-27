// Core Bookstore Client Application
const API_BASE = 'http://localhost:8080/api';
let allBooks = [];

// DOM Elements
const booksGrid = document.getElementById('books-grid');
const searchInput = document.getElementById('search-input');
const cartBadge = document.getElementById('cart-badge');

// Modal Elements
const detailsModal = document.getElementById('details-modal');
const modalCloseBtn = document.getElementById('modal-close-btn');
const modalCover = document.getElementById('modal-cover');
const modalCoverTitle = document.getElementById('modal-cover-title');
const modalCoverAuthor = document.getElementById('modal-cover-author');
const modalBookTitle = document.getElementById('modal-book-title');
const modalBookAuthor = document.getElementById('modal-book-author');
const modalBookDesc = document.getElementById('modal-book-desc');
const modalBookPrice = document.getElementById('modal-book-price');
const modalAddToCartBtn = document.getElementById('modal-add-to-cart-btn');

let selectedBookId = null;

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
  fetchBooks();
  fetchCartCount();
  setupEventListeners();
});

// Setup event handling for search, modal closing, and cart actions
function setupEventListeners() {
  // Search input filtering
  if (searchInput) {
    searchInput.addEventListener('input', handleSearch);
  }

  // Close modal click handlers
  if (modalCloseBtn) {
    modalCloseBtn.addEventListener('click', closeModal);
  }

  // Close modal when clicking on overlay background
  if (detailsModal) {
    detailsModal.addEventListener('click', (e) => {
      if (e.target === detailsModal) {
        closeModal();
      }
    });
  }

  // Close modal on escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && detailsModal.classList.contains('active')) {
      closeModal();
    }
  });

  // Add to cart click handler inside modal
  if (modalAddToCartBtn) {
    modalAddToCartBtn.addEventListener('click', () => {
      if (selectedBookId) {
        addToCart(selectedBookId);
      }
    });
  }
}

// Fetch all book records from backend API
async function fetchBooks() {
  try {
    const response = await fetch(`${API_BASE}/books`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    allBooks = await response.json();
    renderBooks(allBooks);
  } catch (error) {
    console.error('Error fetching book data:', error);
    booksGrid.innerHTML = `
      <div class="no-results">
        <div class="no-results-icon">⚠️</div>
        <p>Unable to load the catalog. Ensure the backend server is running on port 8080.</p>
        <button class="btn btn-outline" style="margin-top: 15px;" onclick="fetchBooks()">Try Again</button>
      </div>`;
  }
}

// Fetch cart items to calculate current total badge count
async function fetchCartCount() {
  try {
    const response = await fetch(`${API_BASE}/cart`);
    if (response.ok) {
      const cartItems = await response.json();
      const totalCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
      updateCartBadge(totalCount);
    }
  } catch (error) {
    console.error('Failed to retrieve cart items:', error);
  }
}

// Update DOM elements representing the cart badge count
function updateCartBadge(count) {
  if (cartBadge) {
    cartBadge.textContent = count;
    cartBadge.style.display = count > 0 ? 'inline-block' : 'none';
  }
}

// Render the book catalog grid
function renderBooks(books) {
  if (!booksGrid) return;
  booksGrid.innerHTML = '';

  if (books.length === 0) {
    booksGrid.innerHTML = `
      <div class="no-results">
        <div class="no-results-icon">🔍</div>
        <p>No books match your search queries.</p>
      </div>`;
    return;
  }

  books.forEach(book => {
    // Generate cover index (1 to 4) for gradients
    const coverIdx = (book.id % 4) + 1;
    
    const card = document.createElement('div');
    card.className = 'book-card';
    card.innerHTML = `
      <div class="book-cover-container">
        <div class="book-cover cover-gradient-${coverIdx}">
          <span class="cover-title">${escapeHTML(book.title)}</span>
          <span class="cover-author">${escapeHTML(book.author)}</span>
        </div>
      </div>
      <div class="book-info">
        <h3 class="book-title">${escapeHTML(book.title)}</h3>
        <p class="book-author">by ${escapeHTML(book.author)}</p>
        <div class="book-price-row">
          <span class="book-price">$${book.price.toFixed(2)}</span>
          <button class="btn btn-outline" onclick="showBookDetails(${book.id})">Details</button>
        </div>
      </div>
    `;
    booksGrid.appendChild(card);
  });

  // Re-run Lucide icons initializer for newly injected html templates
  if (window.lucide) {
    window.lucide.createIcons();
  }
}

// Local client-side search filtering by book title or author
function handleSearch(e) {
  const query = e.target.value.toLowerCase().trim();
  if (!query) {
    renderBooks(allBooks);
    return;
  }

  const filtered = allBooks.filter(book => 
    book.title.toLowerCase().includes(query) || 
    book.author.toLowerCase().includes(query)
  );
  renderBooks(filtered);
}

// View individual book details from dynamic modal
async function showBookDetails(bookId) {
  try {
    const response = await fetch(`${API_BASE}/books/${bookId}`);
    if (!response.ok) {
      throw new Error(`Failed to load details for book ${bookId}`);
    }
    const book = await response.json();
    
    selectedBookId = book.id;
    
    // Set text contents
    modalBookTitle.textContent = book.title;
    modalBookAuthor.textContent = `by ${book.author}`;
    modalBookDesc.textContent = book.description;
    modalBookPrice.textContent = `$${book.price.toFixed(2)}`;
    
    // Configure visual CSS cover
    modalCoverTitle.textContent = book.title;
    modalCoverAuthor.textContent = book.author;
    
    // Remove previous cover gradients, apply matching gradient
    modalCover.className = 'modal-cover';
    const coverIdx = (book.id % 4) + 1;
    modalCover.classList.add(`cover-gradient-${coverIdx}`);
    
    // Open Modal Overlay
    detailsModal.classList.add('active');
    document.body.style.overflow = 'hidden'; // Lock background scroll
  } catch (error) {
    console.error('Error fetching individual book:', error);
    alert('Unable to load book details. Please try again.');
  }
}

// Close the details modal popup
function closeModal() {
  detailsModal.classList.remove('active');
  document.body.style.overflow = 'auto'; // Unlock background scroll
  selectedBookId = null;
}

// POST request to append a book to the backend cart registry
async function addToCart(bookId) {
  try {
    const response = await fetch(`${API_BASE}/cart`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ id: bookId })
    });

    if (!response.ok) {
      throw new Error('Failed to add book to shopping cart');
    }

    const updatedCart = await response.json();
    const totalCount = updatedCart.reduce((acc, item) => acc + item.quantity, 0);
    updateCartBadge(totalCount);
    
    // Smooth closure transition
    closeModal();
    
    // Simple visual feedback
    const toast = document.createElement('div');
    toast.style.position = 'fixed';
    toast.style.bottom = '24px';
    toast.style.right = '24px';
    toast.style.background = 'var(--secondary)';
    toast.style.color = 'white';
    toast.style.padding = '12px 24px';
    toast.style.borderRadius = 'var(--radius-md)';
    toast.style.boxShadow = 'var(--shadow-lg)';
    toast.style.zIndex = '2000';
    toast.style.fontSize = '0.9rem';
    toast.style.fontWeight = '600';
    toast.style.animation = 'slideUp 0.3s ease-out';
    toast.textContent = 'Book added to cart successfully!';
    
    document.body.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 0.4s ease';
      setTimeout(() => toast.remove(), 400);
    }, 2500);

  } catch (error) {
    console.error('Error adding to cart:', error);
    alert('Could not add book to cart. Ensure the server is online.');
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

// Dynamically inject custom animation CSS to support nice slide toast
const styleSheet = document.createElement("style");
styleSheet.innerText = `
@keyframes slideUp {
  from { transform: translateY(100px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}
`;
document.head.appendChild(styleSheet);
