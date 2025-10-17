document.addEventListener('DOMContentLoaded', function () {
  let currentUser = localStorage.getItem('currentUser') || null;

  function getUsers() {
    return JSON.parse(localStorage.getItem('users') || '{}');
  }

  function saveUsers(users) {
    localStorage.setItem('users', JSON.stringify(users));
  }

  function getCurrentCart() {
    const users = getUsers();
    if (currentUser && users[currentUser]) {
      return Array.isArray(users[currentUser].cart) ? users[currentUser].cart : [];
    }
    return [];
  }

  function saveCurrentCart(cart) {
    const users = getUsers();
    if (currentUser && users[currentUser]) {
      users[currentUser].cart = cart;
      saveUsers(users);
    }
  }

  function updateCartCount() {
    const cart = getCurrentCart();
    const cartCountElem = document.getElementById('cartCount');
    if (cartCountElem && Array.isArray(cart)) {
      cartCountElem.textContent = cart.length;
    }
  }

  function showCartMessage(msg) {
    const cartMsg = document.getElementById('cartMessage');
    if (!cartMsg) return;
    cartMsg.textContent = msg;
    cartMsg.classList.remove('opacity-0');
    cartMsg.classList.add('opacity-100');
    setTimeout(() => {
      cartMsg.classList.remove('opacity-100');
      cartMsg.classList.add('opacity-0');
    }, 1500);
  }

  function showUserModal() {
    const modal = document.getElementById('userModal');
    if (modal) modal.classList.remove('hidden');
  }

  function hideUserModal() {
    const modal = document.getElementById('userModal');
    if (modal) modal.classList.add('hidden');
    const err = document.getElementById('userError');
    if (err) err.textContent = '';
  }

  function loginOrRegister(username, password) {
    const users = getUsers();
    if (users[username]) {
      if (users[username].password === password) {
        currentUser = username;
        localStorage.setItem('currentUser', username);
        return true;
      }
      return false;
    } else {
      users[username] = { password, cart: [] };
      saveUsers(users);
      currentUser = username;
      localStorage.setItem('currentUser', username);
      return true;
    }
  }

  function renderWishlist() {
    const users = getUsers();
    const wishlistBtn = document.getElementById('wishlistBtn');
    if (!wishlistBtn) return;
    if (currentUser && users[currentUser] && Array.isArray(users[currentUser].wishlist)) {
      wishlistBtn.textContent = `Wishlist (${users[currentUser].wishlist.length})`;
    } else {
      wishlistBtn.textContent = 'Wishlist';
    }
  }

  function renderOrderHistory() {
    const users = getUsers();
    const section = document.getElementById('orderHistorySection');
    const list = document.getElementById('orderHistoryList');
    if (currentUser && users[currentUser] && Array.isArray(users[currentUser].orders) && users[currentUser].orders.length > 0) {
      if (section) section.classList.remove('hidden');
      if (list) {
        list.innerHTML = users[currentUser].orders
          .map(o => `<li class="bg-white rounded shadow p-3 flex justify-between items-center"><span>${o.item}</span><span class="text-green-600 font-bold">₹${o.price}</span><span class="text-xs text-gray-400">${o.date}</span></li>`)
          .join('');
      }
    } else {
      if (section) section.classList.add('hidden');
      if (list) list.innerHTML = '';
    }
  }

  window.addToWishlist = function (item) {
    if (!currentUser) {
      showUserModal();
      return;
    }
    const users = getUsers();
    if (!users[currentUser]) return;
    if (!users[currentUser].wishlist) users[currentUser].wishlist = [];
    if (!users[currentUser].wishlist.includes(item)) {
      users[currentUser].wishlist.push(item);
      saveUsers(users);
      showCartMessage('Added to wishlist!');
    } else {
      showCartMessage('Already in wishlist!');
    }
    renderWishlist();
  };

  window.addToCart = function (item) {
    if (!currentUser) {
      showUserModal();
      return;
    }
    const cart = getCurrentCart();
    cart.push(item);
    saveCurrentCart(cart);
    updateCartCount();
    showCartMessage('Added to cart!');
  };

  window.buyNow = function (item, price) {
    if (!currentUser) {
      showUserModal();
      return;
    }
    const users = getUsers();
    if (!users[currentUser]) return;
    if (!Array.isArray(users[currentUser].orders)) users[currentUser].orders = [];
    const order = { item, price, date: new Date().toLocaleString() };
    users[currentUser].orders.push(order);
    saveUsers(users);
    showPurchaseModal(order);
    renderOrderHistory();
  };

  function showPurchaseModal(order) {
    const details = document.getElementById('purchaseDetails');
    const modal = document.getElementById('purchaseModal');
    if (details && modal) {
      details.innerHTML = `<strong>${order.item}</strong> for ₹${order.price}<br><span class="text-sm text-gray-500">${order.date}</span>`;
      modal.classList.remove('hidden');
    }
  }

  function logoutUser() {
    localStorage.removeItem('currentUser');
    currentUser = null;
    updateCartCount();
    renderWishlist();
    showCartMessage('Logged out!');
    setTimeout(() => location.reload(), 800);
  }

  function buyCart() {
    if (!currentUser) {
      showUserModal();
      return;
    }
    const cart = getCurrentCart();
    if (!Array.isArray(cart) || cart.length === 0) {
      showCartMessage('Cart is empty!');
      return;
    }
    saveCurrentCart([]);
    updateCartCount();
    showCartMessage('Purchase successful!');
  }

  function showCartPreview() {
    if (!currentUser) {
      showUserModal();
      return;
    }
    const cart = getCurrentCart();
    if (!Array.isArray(cart) || cart.length === 0) {
      showCartMessage('Cart is empty!');
      return;
    }
    alert('Cart: ' + cart.join(', '));
  }

  const userModal = document.getElementById('userModal');
  if (userModal && !document.getElementById('logoutBtn')) {
    const btn = document.createElement('button');
    btn.id = 'logoutBtn';
    btn.className = 'mt-2 w-full bg-red-500 text-white py-2 rounded hover:bg-red-600';
    btn.textContent = 'Logout';
    btn.onclick = logoutUser;
    const form = userModal.querySelector('form');
    if (form) form.insertAdjacentElement('afterend', btn);
    else userModal.appendChild(btn);
  }

  const wishlistBtn = document.getElementById('wishlistBtn');
  if (wishlistBtn) {
    wishlistBtn.addEventListener('click', function () {
      const users = getUsers();
      if (!currentUser || !users[currentUser] || !Array.isArray(users[currentUser].wishlist) || users[currentUser].wishlist.length === 0) {
        showCartMessage('Wishlist is empty!');
        return;
      }
      alert('Wishlist: ' + users[currentUser].wishlist.join(', '));
    });
  }

  const searchInput = document.getElementById('searchInput');
  if (searchInput) {
    searchInput.addEventListener('input', function (e) {
      const query = e.target.value.toLowerCase();
      document.querySelectorAll('.grid .bg-white').forEach(card => {
        const text = card.textContent.toLowerCase();
        card.style.display = text.includes(query) ? '' : 'none';
      });
    });
  }

  const cartBtn = document.getElementById('cartBtn');
  if (cartBtn) {
    cartBtn.addEventListener('dblclick', showCartPreview);
    cartBtn.addEventListener('click', buyCart);
  }

  const profileBtn = document.getElementById('profileBtn');
  if (profileBtn) profileBtn.addEventListener('click', showUserModal);

  const closeModal = document.getElementById('closeModal');
  if (closeModal) closeModal.addEventListener('click', hideUserModal);

  const closePurchaseModalBtn = document.getElementById('closePurchaseModal');
  if (closePurchaseModalBtn) {
    closePurchaseModalBtn.onclick = function () {
      const pm = document.getElementById('purchaseModal');
      if (pm) pm.classList.add('hidden');
    };
  }

  const registerForm = document.getElementById('registerForm');
  if (registerForm) {
    registerForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const usernameElem = document.getElementById('username');
      const passwordElem = document.getElementById('password');
      const userError = document.getElementById('userError');
      const username = usernameElem ? usernameElem.value.trim() : '';
      const password = passwordElem ? passwordElem.value : '';
      if (!username || !password) {
        if (userError) userError.textContent = 'Please enter username and password.';
        return;
      }
      if (loginOrRegister(username, password)) {
        hideUserModal();
        updateCartCount();
        renderOrderHistory();
        renderWishlist();
        showCartMessage('Logged in as ' + username);
      } else {
        if (userError) userError.textContent = 'Incorrect password.';
      }
    });
  }

  document.querySelectorAll('.bg-white .p-4').forEach(card => {
    const name = card.querySelector('h3') ? card.querySelector('h3').textContent : null;
    if (name && !card.querySelector('.wishlist-btn')) {
      const btn = document.createElement('button');
      btn.className = 'wishlist-btn mt-2 w-full bg-pink-500 text-white py-2 rounded hover:bg-pink-600';
      btn.textContent = 'Add to Wishlist';
      btn.onclick = function () { window.addToWishlist(name); };
      card.appendChild(btn);
    }
  });

  renderWishlist();
  renderOrderHistory();
  updateCartCount();
});
