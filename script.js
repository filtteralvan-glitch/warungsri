// Data produk dari localStorage
let products = [];
let cart = [];
let totalIncome = 0;
let totalOutcome = 0;

// DOM
const productListEl = document.getElementById('product-list');
const cartItemsEl = document.getElementById('cart-items');
const cartTotalPriceSpan = document.getElementById('cart-total-price');
const customerMoneyInput = document.getElementById('customer-money');
const changeAmountSpan = document.getElementById('change-amount');
const payBtn = document.getElementById('pay-btn');
const clearCartBtn = document.getElementById('clear-cart-btn');
const totalIncomeSpan = document.getElementById('total-income');
const totalOutcomeSpan = document.getElementById('total-outcome');
const balanceSpan = document.getElementById('balance');
const expenseNominal = document.getElementById('expense-nominal');
const expenseDesc = document.getElementById('expense-desc');
const addExpenseBtn = document.getElementById('add-expense-btn');
const searchInput = document.getElementById('search-product');

// Konfigurasi nomor WhatsApp tujuan (isi dengan nomor admin/owner)
// Gunakan kode negara tanpa '+' (contoh: 6281234567890)
const ADMIN_WHATSAPP = "6287864299548"; // GANTI DENGAN NOMOR TUJUAN

// Helper
function formatRupiah(angka) {
    return 'Rp ' + angka.toLocaleString('id-ID');
}
function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>]/g, m => m === '&' ? '&amp;' : m === '<' ? '&lt;' : '&gt;');
}

// Load & sync storage
function loadProductsFromStorage() {
    const stored = localStorage.getItem('warung_products');
    if (stored) {
        products = JSON.parse(stored);
    } else {
        products = [
            { id: 1, name: "Indomie Goreng", price: 3500, stock: 12 },
            { id: 2, name: "Telur Ayam (butir)", price: 2000, stock: 15 },
            { id: 3, name: "Sabun Mandi", price: 4500, stock: 8 },
            { id: 4, name: "Beras 1kg", price: 13000, stock: 5 },
            { id: 5, name: "Minyak Goreng 1L", price: 18000, stock: 4 },
            { id: 6, name: "Gula Pasir 1kg", price: 15000, stock: 7 },
            { id: 7, name: "Teh Botol", price: 5000, stock: 10 }
        ];
        localStorage.setItem('warung_products', JSON.stringify(products));
    }
}
function syncProductsToStorage() {
    localStorage.setItem('warung_products', JSON.stringify(products));
}

// Render produk dengan status stok habis
function renderProducts() {
    const keyword = searchInput.value.toLowerCase().trim();
    let filtered = keyword === '' ? products : products.filter(p => p.name.toLowerCase().includes(keyword));
    if (filtered.length === 0) {
        productListEl.innerHTML = '<div style="text-align:center; padding:40px; color:#8a99b4;">⚠️ Tidak ada produk</div>';
        return;
    }
    productListEl.innerHTML = '';
    filtered.forEach(product => {
        const isOut = product.stock <= 0;
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <div class="product-name">
                <span>${escapeHtml(product.name)}</span>
                <i class="fas fa-tag"></i>
            </div>
            <div class="product-price">${formatRupiah(product.price)}</div>
            <div class="product-stock ${isOut ? 'stock-habis' : ''}">
                <i class="fas fa-boxes"></i> Stok: ${product.stock}
                ${isOut ? '<span class="badge-habis"> Habis!</span>' : ''}
            </div>
            <div class="product-actions">
                <input type="number" id="qty-${product.id}" value="1" min="1" ${isOut ? 'disabled' : ''}>
                <button class="btn-add-cart" data-id="${product.id}" ${isOut ? 'disabled' : ''}>
                    <i class="fas fa-cart-plus"></i> Tambah
                </button>
                <button class="btn-stock" data-id="${product.id}">
                    <i class="fas fa-plus-circle"></i> Tambah Stok
                </button>
            </div>
        `;
        productListEl.appendChild(card);
    });
    // Event tombol tambah keranjang
    document.querySelectorAll('.btn-add-cart:not([disabled])').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = parseInt(btn.dataset.id);
            const qtyInput = document.getElementById(`qty-${id}`);
            let qty = parseInt(qtyInput.value);
            if (isNaN(qty) || qty < 1) qty = 1;
            addToCart(id, qty);
        });
    });
    // Event tombol tambah stok
    document.querySelectorAll('.btn-stock').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = parseInt(btn.dataset.id);
            const qtyInput = document.getElementById(`qty-${id}`);
            let addQty = parseInt(qtyInput.value);
            if (isNaN(addQty) || addQty < 1) addQty = 1;
            const product = products.find(p => p.id === id);
            if (product) {
                product.stock += addQty;
                syncProductsToStorage();
                renderProducts();
                renderCart();
                alert(`✅ Stok ${product.name} +${addQty}. Sekarang: ${product.stock}`);
            }
        });
    });
}

// Fungsi keranjang
function addToCart(productId, qty) {
    const product = products.find(p => p.id === productId);
    if (!product || product.stock <= 0) {
        alert('Stok habis, tidak bisa ditambahkan');
        return;
    }
    if (qty > product.stock) {
        alert(`Stok hanya ${product.stock}`);
        return;
    }
    const existing = cart.find(item => item.id === productId);
    if (existing) {
        const newQty = existing.quantity + qty;
        if (newQty > product.stock) {
            alert(`Melebihi stok (${product.stock})`);
            return;
        }
        existing.quantity = newQty;
    } else {
        cart.push({ id: product.id, name: product.name, price: product.price, quantity: qty });
    }
    renderCart();
}
function removeCartItem(productId) {
    cart = cart.filter(item => item.id !== productId);
    renderCart();
}
function updateCartQty(productId, delta) {
    const item = cart.find(i => i.id === productId);
    if (!item) return;
    const newQty = item.quantity + delta;
    if (newQty < 1) {
        removeCartItem(productId);
        return;
    }
    const prodStock = products.find(p => p.id === productId).stock;
    if (newQty > prodStock) {
        alert(`Stok hanya ${prodStock}`);
        return;
    }
    item.quantity = newQty;
    renderCart();
}
function getCartTotal() {
    return cart.reduce((sum, i) => sum + (i.price * i.quantity), 0);
}
function renderCart() {
    if (cart.length === 0) {
        cartItemsEl.innerHTML = '<div class="empty-cart"><i class="fas fa-basket-shopping"></i> Keranjang kosong</div>';
        cartTotalPriceSpan.innerText = formatRupiah(0);
        updateChangePreview();
        return;
    }
    let html = '';
    cart.forEach(item => {
        html += `
            <div class="cart-item">
                <div class="cart-item-info">
                    <div class="cart-item-name">${escapeHtml(item.name)}</div>
                    <div class="cart-item-price">${formatRupiah(item.price)}</div>
                </div>
                <div class="cart-item-qty">
                    <button class="qty-btn" data-id="${item.id}" data-delta="-1">-</button>
                    <span>${item.quantity}</span>
                    <button class="qty-btn" data-id="${item.id}" data-delta="1">+</button>
                </div>
                <div class="cart-item-subtotal">${formatRupiah(item.price * item.quantity)}</div>
                <button class="delete-item" data-id="${item.id}"><i class="fas fa-trash-can"></i></button>
            </div>
        `;
    });
    cartItemsEl.innerHTML = html;
    cartTotalPriceSpan.innerText = formatRupiah(getCartTotal());
    updateChangePreview();
    document.querySelectorAll('.qty-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = parseInt(btn.dataset.id);
            const delta = parseInt(btn.dataset.delta);
            updateCartQty(id, delta);
        });
    });
    document.querySelectorAll('.delete-item').forEach(btn => {
        btn.addEventListener('click', () => removeCartItem(parseInt(btn.dataset.id)));
    });
}
function updateChangePreview() {
    const total = getCartTotal();
    let uang = parseFloat(customerMoneyInput.value);
    if (isNaN(uang)) uang = 0;
    changeAmountSpan.innerText = formatRupiah(uang >= total ? uang - total : 0);
}

// Proses pembayaran & update stok
function processPayment() {
    if (cart.length === 0) {
        alert('Keranjang kosong, tidak ada transaksi.');
        return;
    }
    
    const metode = document.querySelector('input[name="paymentMethod"]:checked').value;
    const total = getCartTotal();
    
    if (metode === 'tunai') {
        let uang = parseFloat(customerMoneyInput.value);
        if (isNaN(uang) || uang < total) {
            alert(`Uang customer kurang! Total: ${formatRupiah(total)}`);
            return;
        }
        // Validasi stok
        for (let item of cart) {
            const prod = products.find(p => p.id === item.id);
            if (!prod || prod.stock < item.quantity) {
                alert(`Stok ${prod?.name} tidak cukup! (tersisa ${prod?.stock || 0})`);
                return;
            }
        }
        // Kurangi stok
        for (let item of cart) {
            const prod = products.find(p => p.id === item.id);
            prod.stock -= item.quantity;
        }
        totalIncome += total;
        syncProductsToStorage();
        
        const kembalian = uang - total;
        alert(`✅ Transaksi TUNAI sukses!\nTotal: ${formatRupiah(total)}\nUang: ${formatRupiah(uang)}\nKembalian: ${formatRupiah(kembalian)}`);
        
        // Kirim nota via WhatsApp
        sendReceiptToWA(cart, total, 'tunai', uang, kembalian);
        
        // Reset keranjang & form
        cart = [];
        customerMoneyInput.value = '0';
        renderProducts();
        renderCart();
        updateFinanceUI();
    } 
    else if (metode === 'qris') {
        // Validasi stok
        for (let item of cart) {
            const prod = products.find(p => p.id === item.id);
            if (!prod || prod.stock < item.quantity) {
                alert(`Stok ${prod?.name} tidak cukup! (tersisa ${prod?.stock || 0})`);
                return;
            }
        }
        // Kurangi stok
        for (let item of cart) {
            const prod = products.find(p => p.id === item.id);
            prod.stock -= item.quantity;
        }
        totalIncome += total;
        syncProductsToStorage();
        
        alert(`✅ Transaksi QRIS sukses!\nTotal: ${formatRupiah(total)}\nPembayaran via QRIS (lunas)`);
        
        // Kirim nota via WhatsApp
        sendReceiptToWA(cart, total, 'qris');
        
        // Reset keranjang
        cart = [];
        customerMoneyInput.value = '0';
        renderProducts();
        renderCart();
        updateFinanceUI();
    }
}

// Keuangan
function updateFinanceUI() {
    totalIncomeSpan.innerText = formatRupiah(totalIncome);
    totalOutcomeSpan.innerText = formatRupiah(totalOutcome);
    balanceSpan.innerText = formatRupiah(totalIncome - totalOutcome);
}
function addExpense() {
    let nominal = parseFloat(expenseNominal.value);
    if (isNaN(nominal) || nominal <= 0) {
        alert('Nominal harus > 0');
        return;
    }
    totalOutcome += nominal;
    updateFinanceUI();
    alert(`Pengeluaran: ${formatRupiah(nominal)} - ${expenseDesc.value.trim() || '-'}`);
    expenseNominal.value = '';
    expenseDesc.value = '';
}

// Event listeners
customerMoneyInput.addEventListener('input', updateChangePreview);
payBtn.addEventListener('click', processPayment);
clearCartBtn.addEventListener('click', () => {
    if (cart.length && confirm('Kosongkan keranjang?')) {
        cart = [];
        renderCart();
    }
});
addExpenseBtn.addEventListener('click', addExpense);
searchInput.addEventListener('input', () => renderProducts());

function sendReceiptToWA(cart, total, metode, uangCustomer = null, kembalian = null) {
    let message = "🧾 *NOTA TRANSAKSI WARUNG * 🧾\n\n";
    message += `Tanggal: ${new Date().toLocaleString('id-ID')}\n`;
    message += `Metode: ${metode.toUpperCase()}\n`;
    message += "----------------------------\n";
    cart.forEach(item => {
        message += `${item.name} x ${item.quantity} = ${formatRupiah(item.price * item.quantity)}\n`;
    });
    message += "----------------------------\n";
    message += `Total: ${formatRupiah(total)}\n`;
    if (metode === 'tunai') {
        message += `Uang Tunai: ${formatRupiah(uangCustomer)}\n`;
        message += `Kembalian: ${formatRupiah(kembalian)}\n`;
    } else {
        message += `Pembayaran QRIS (lunas)\n`;
    }
    message += "----------------------------\n";
    message += "Semangat!!";
    
    // Encode pesan untuk URL
    const encodedMsg = encodeURIComponent(message);
    const waLink = `https://wa.me/${ADMIN_WHATSAPP}?text=${encodedMsg}`;
    window.open(waLink, '_blank');
}

// Init
function init() {
    loadProductsFromStorage();
    renderProducts();
    renderCart();
    updateFinanceUI();
    customerMoneyInput.value = '0';
    updateChangePreview();
}
// Event listener untuk metode pembayaran
document.querySelectorAll('input[name="paymentMethod"]').forEach(radio => {
    radio.addEventListener('change', function() {
        const customerMoneyInputField = document.getElementById('customer-money');
        const changeInfoDiv = document.querySelector('.change-info');
        if (this.value === 'qris') {
            customerMoneyInputField.disabled = true;
            customerMoneyInputField.value = '0';
            changeInfoDiv.style.opacity = '0.5';
            changeAmountSpan.innerText = formatRupiah(0);
        } else {
            customerMoneyInputField.disabled = false;
            changeInfoDiv.style.opacity = '1';
            updateChangePreview();
        }
    });
});

// Set state awal sesuai radio yang tercentang (misal tunai)
document.querySelector('input[name="paymentMethod"]:checked').dispatchEvent(new Event('change'));
init();
