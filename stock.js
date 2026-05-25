// Data produk disimpan di localStorage dengan kunci 'warung_products'
let products = [];

// Load data dari localStorage atau default
function loadProducts() {
    const stored = localStorage.getItem('warung_products');
    if (stored) {
        products = JSON.parse(stored);
    } else {
        // Data default jika belum ada
        products = [
            { id: 1, name: "Indomie Goreng", price: 3500, stock: 12 },
            { id: 2, name: "Telur Ayam (butir)", price: 2000, stock: 15 },
            { id: 3, name: "Sabun Mandi", price: 4500, stock: 8 },
            { id: 4, name: "Beras 1kg", price: 13000, stock: 5 },
            { id: 5, name: "Minyak Goreng 1L", price: 18000, stock: 4 },
            { id: 6, name: "Gula Pasir 1kg", price: 15000, stock: 7 },
            { id: 7, name: "Teh Botol", price: 5000, stock: 10 }
        ];
        saveProducts();
    }
}

function saveProducts() {
    localStorage.setItem('warung_products', JSON.stringify(products));
}

// Helper format Rupiah
function formatRupiah(angka) {
    return 'Rp ' + angka.toLocaleString('id-ID');
}

function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>]/g, function(m) {
        if (m === '&') return '&amp;';
        if (m === '<') return '&lt;';
        if (m === '>') return '&gt;';
        return m;
    });
}

// Render tabel stok
function renderStockTable() {
    const keyword = document.getElementById('search-stock').value.toLowerCase().trim();
    let filtered = keyword === '' ? products : products.filter(p => p.name.toLowerCase().includes(keyword));
    const tbody = document.getElementById('stock-table-body');
    if (filtered.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;">Tidak ada produk</td></tr>';
        return;
    }
    tbody.innerHTML = '';
    filtered.forEach(prod => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${prod.id}</td>
            <td>${escapeHtml(prod.name)}</td>
            <td>${formatRupiah(prod.price)}</td>
            <td>${prod.stock}</td>
            <td class="action-buttons">
                <button class="btn-icon edit" data-id="${prod.id}"><i class="fas fa-edit"></i> Edit</button>
                <button class="btn-icon stock" data-id="${prod.id}"><i class="fas fa-cubes"></i> Stok</button>
                <button class="btn-icon delete" data-id="${prod.id}"><i class="fas fa-trash"></i> Hapus</button>
            </td>
        `;
        tbody.appendChild(row);
    });

    // Event listeners untuk tombol aksi
    document.querySelectorAll('.btn-icon.edit').forEach(btn => {
        btn.addEventListener('click', () => openEditProduct(parseInt(btn.dataset.id)));
    });
    document.querySelectorAll('.btn-icon.stock').forEach(btn => {
        btn.addEventListener('click', () => openStockModal(parseInt(btn.dataset.id)));
    });
    document.querySelectorAll('.btn-icon.delete').forEach(btn => {
        btn.addEventListener('click', () => deleteProduct(parseInt(btn.dataset.id)));
    });
}

// Modal Tambah/Edit Produk
const modal = document.getElementById('product-modal');
const editIdInput = document.getElementById('edit-id');
const productName = document.getElementById('product-name');
const productPrice = document.getElementById('product-price');
const productStock = document.getElementById('product-stock');
const modalTitle = document.getElementById('modal-title');

function openAddProduct() {
    modalTitle.innerText = 'Tambah Produk Baru';
    editIdInput.value = '';
    productName.value = '';
    productPrice.value = '';
    productStock.value = '';
    modal.style.display = 'flex';
}

function openEditProduct(id) {
    const prod = products.find(p => p.id === id);
    if (!prod) return;
    modalTitle.innerText = 'Edit Produk';
    editIdInput.value = prod.id;
    productName.value = prod.name;
    productPrice.value = prod.price;
    productStock.value = prod.stock;
    modal.style.display = 'flex';
}

function saveProduct() {
    const id = editIdInput.value ? parseInt(editIdInput.value) : null;
    const name = productName.value.trim();
    const price = parseInt(productPrice.value);
    let stock = parseInt(productStock.value);
    if (!name || isNaN(price) || price <= 0) {
        alert('Nama dan harga harus diisi dengan benar');
        return;
    }
    if (isNaN(stock) || stock < 0) stock = 0;
    
    if (id) {
        // Edit existing
        const index = products.findIndex(p => p.id === id);
        if (index !== -1) {
            products[index] = { ...products[index], name, price, stock };
        }
    } else {
        // Tambah baru: cari ID terbaru
        const newId = products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 8;
        products.push({ id: newId, name, price, stock });
    }
    saveProducts();
    renderStockTable();
    closeModal();
    alert('Produk berhasil disimpan!');
}

function deleteProduct(id) {
    if (confirm('Yakin hapus produk ini?')) {
        products = products.filter(p => p.id !== id);
        saveProducts();
        renderStockTable();
        alert('Produk dihapus');
    }
}

// Modal untuk mengatur stok (tambah/kurang)
const stockModal = document.getElementById('stock-modal');
let currentStockProductId = null;

function openStockModal(id) {
    const prod = products.find(p => p.id === id);
    if (!prod) return;
    currentStockProductId = id;
    document.getElementById('stock-product-name').innerHTML = `<strong>${escapeHtml(prod.name)}</strong> (Stok saat ini: ${prod.stock})`;
    document.getElementById('stock-change-qty').value = 1;
    stockModal.style.display = 'flex';
}

function changeStock(increment) {
    const qty = parseInt(document.getElementById('stock-change-qty').value);
    if (isNaN(qty) || qty <= 0) {
        alert('Jumlah harus lebih dari 0');
        return;
    }
    const prod = products.find(p => p.id === currentStockProductId);
    if (!prod) return;
    if (increment) {
        prod.stock += qty;
    } else {
        if (prod.stock - qty < 0) {
            alert('Stok tidak boleh negatif!');
            return;
        }
        prod.stock -= qty;
    }
    saveProducts();
    renderStockTable();
    stockModal.style.display = 'none';
    alert(`Stok ${prod.name} sekarang: ${prod.stock}`);
}

function closeModal() {
    modal.style.display = 'none';
}
function closeStockModal() {
    stockModal.style.display = 'none';
}

// Event listeners
document.getElementById('open-add-product-btn').addEventListener('click', openAddProduct);
document.getElementById('save-product-btn').addEventListener('click', saveProduct);
document.getElementById('cancel-modal-btn').addEventListener('click', closeModal);
document.querySelector('.close-modal').addEventListener('click', closeModal);
document.querySelector('.close-stock-modal').addEventListener('click', closeStockModal);
document.getElementById('increase-stock-btn').addEventListener('click', () => changeStock(true));
document.getElementById('decrease-stock-btn').addEventListener('click', () => changeStock(false));
document.getElementById('search-stock').addEventListener('input', renderStockTable);

// Tutup modal jika klik di luar area konten
window.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
    if (e.target === stockModal) closeStockModal();
});

// Inisialisasi
loadProducts();
renderStockTable();