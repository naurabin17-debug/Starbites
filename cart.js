/**
 * Logika Dinamis Keranjang Belanja untuk Starbites Mochi
 * File: cart.js
 */

// --- FUNGSI UTAMA UNTUK MENYIMPAN DAN MENGAMBIL DATA ---

const getCart = () => {
    const cart = localStorage.getItem('starbitesCart');
    return cart ? JSON.parse(cart) : [];
};

const saveCart = (cart) => {
    localStorage.setItem('starbitesCart', JSON.stringify(cart));
};

const formatRupiah = (number) => {
    // Fungsi ini memastikan angka nol dihandle dengan benar sebelum formatting
    if (number === 0 || isNaN(number)) {
        return 'Rp 0';
    }
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(number);
};

// --- FUNGSI UNTUK LOGIKA DI HALAMAN MENU (MENAMBAH ITEM) ---
const setupAddToCartButtons = () => {
    const addToCartButtons = document.querySelectorAll('.add-to-cart-btn');

    addToCartButtons.forEach(button => {
        button.addEventListener('click', () => {
            const id = button.dataset.id;
            const name = button.dataset.name;
            // PENTING: Pastikan harga diubah menjadi integer (angka)
            const price = parseInt(button.dataset.price); 

            let cart = getCart();
            const existingItem = cart.find(item => item.id === id);

            if (existingItem) {
                existingItem.quantity += 1;
            } else {
                // Gunakan id produk (mochi-01) untuk menyinkronkan dengan nama file gambar
                cart.push({ id, name, price, quantity: 1 }); 
            }

            saveCart(cart);
            alert(`${name} telah ditambahkan ke keranjang!`);
            
            // Opsional: Jika tombol berada di cart.html (tidak terjadi di sini)
            if (document.getElementById('cart-list-container')) {
                 renderCart();
            }
        });
    });
};

// --- FUNGSI UNTUK LOGIKA DI HALAMAN KERANJANG (CART) ---

const updateQuantity = (event) => {
    const input = event.target;
    const id = input.dataset.id;
    const newQuantity = Math.max(1, parseInt(input.value) || 1); 

    let cart = getCart();
    const item = cart.find(i => i.id === id);

    if (item) {
        item.quantity = newQuantity;
        saveCart(cart);
        renderCart(); // Render ulang keranjang
    }
};

const removeItem = (event) => {
    const id = event.target.dataset.id;
    let cart = getCart();
    
    // Hapus item dari array
    cart = cart.filter(item => item.id !== id);

    saveCart(cart);
    renderCart(); // Render ulang keranjang
};


const renderCart = () => {
    const cart = getCart();
    const container = document.getElementById('cart-list-container');
    const subtotalEl = document.getElementById('cart-subtotal');
    const totalEl = document.getElementById('cart-total');

    // Cek apakah elemen target ada di halaman ini (cart.html)
    if (!container || !subtotalEl || !totalEl) return; 

    // Kosongkan container sebelum mengisi ulang
    container.innerHTML = '';
    
    let overallTotal = 0;

    if (cart.length === 0) {
        // Tampilkan pesan keranjang kosong
        container.innerHTML = '<p class="empty-cart-message" style="text-align: center; color: #888;">Keranjang Anda masih kosong. Yuk, pilih mochi favorit!</p>';
    } else {
        
        cart.forEach(item => {
            const subtotal = item.price * item.quantity;
            overallTotal += subtotal;

            const itemEl = document.createElement('div');
            itemEl.classList.add('cart-item');
            
            // Template string untuk item keranjang. Menggunakan item.id untuk gambar.
            itemEl.innerHTML = `
                <img src="images/${item.id}.jpg" alt="${item.name}" class="cart-img">
                <div class="item-details">
                    <h3>${item.name}</h3>
                    <p>Harga Satuan: ${formatRupiah(item.price)}</p>
                    <div class="quantity-control">
                        <label for="qty-${item.id}">Qty:</label>
                        <input type="number" id="qty-${item.id}" value="${item.quantity}" min="1" data-id="${item.id}" class="qty-input">
                    </div>
                </div>
                <p class="item-subtotal">${formatRupiah(subtotal)}</p>
                <button class="remove-btn" data-id="${item.id}">Hapus</button>
            `;
            container.appendChild(itemEl);
        });

        // Tambahkan event listener untuk mengubah kuantitas dan menghapus item
        document.querySelectorAll('.qty-input').forEach(input => {
            input.addEventListener('change', updateQuantity);
        });

        document.querySelectorAll('.remove-btn').forEach(button => {
            button.addEventListener('click', removeItem);
        });
    }

    // Update total di ringkasan
    subtotalEl.textContent = formatRupiah(overallTotal);
    
    // Diskon dan Total Akhir (Saat ini diskon 0)
    document.getElementById('cart-discount').textContent = formatRupiah(0);
    totalEl.textContent = formatRupiah(overallTotal);
};

// --- FUNGSI BARU UNTUK HALAMAN CHECKOUT & SUKSES ---

// Fungsi untuk menghapus keranjang dari Local Storage
const cleanCart = () => {
    localStorage.removeItem('starbitesCart');
};

// Fungsi untuk me-render ringkasan total di halaman checkout (bukan detail item)
const renderCheckoutSummary = () => {
    const cart = getCart();
    const subtotalEl = document.getElementById('cart-subtotal');
    const totalEl = document.getElementById('cart-total');
    const detailsContainer = document.getElementById('checkout-cart-details'); // Ambil container baru

    if (!subtotalEl || !totalEl) return;

    let overallTotal = 0;
    
    // 1. Hitung Subtotal
    cart.forEach(item => {
        overallTotal += item.price * item.quantity;
    });

    // 2. Hitung Total Akhir (+ Ongkir Rp 10.000)
    const shippingCost = 10000;
    const finalTotal = overallTotal + shippingCost;
    
    // 3. Render Detail Item di Checkout (Versi Sederhana)
    if (detailsContainer) {
        if (cart.length === 0) {
            detailsContainer.innerHTML = '<p class="empty-cart-message">Keranjang kosong.</p>';
        } else {
             detailsContainer.innerHTML = cart.map(item => `
                <div class="summary-line">
                    <span style="font-weight: 400;">${item.name} (${item.quantity}x)</span>
                    <span>${formatRupiah(item.price * item.quantity)}</span>
                </div>
            `).join('');
        }
    }

    // 4. Update Ringkasan Total
    subtotalEl.textContent = formatRupiah(overallTotal);
    totalEl.textContent = formatRupiah(finalTotal);
};


// MODIFIKASI BLOK INICIALISASI (DOMContentLoaded)
document.addEventListener('DOMContentLoaded', () => {
    if (document.querySelector('.add-to-cart-btn')) {
        setupAddToCartButtons();
    }
    
    if (document.getElementById('cart-list-container')) {
        renderCart();
    }
    
    // Panggil fungsi render checkout jika berada di checkout.html
    if (document.querySelector('.checkout-content')) {
        renderCheckoutSummary();
    }
});

// --- INICIALISASI (Menjalankan Fungsi Berdasarkan Halaman) ---

document.addEventListener('DOMContentLoaded', () => {
    // Jalankan fungsi penambahan item jika berada di menu.html
    if (document.querySelector('.add-to-cart-btn')) {
        setupAddToCartButtons();
    }
    // Jalankan fungsi rendering keranjang jika berada di cart.html
    if (document.getElementById('cart-list-container')) {
        renderCart();
    }
});