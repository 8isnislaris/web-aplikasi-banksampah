/**
 * Bank Sampah Admin - Aplikasi Dashboard
 * File: js/app.js
 * Berisi fungsi-fungsi umum aplikasi
 */

// Data contoh untuk aplikasi
const sampleData = {
    nasabah: [
        { id: 1, nomor: 'NSB001', nama: 'Ahmad Sanusi', alamat: 'Jl. Merdeka No. 12', telepon: '081234567890', tanggalDaftar: '2023-03-15' },
        { id: 2, nomor: 'NSB002', nama: 'Siti Rahayu', alamat: 'Jl. Diponegoro No. 45', telepon: '082345678901', tanggalDaftar: '2023-03-18' },
        { id: 3, nomor: 'NSB003', nama: 'Budi Santoso', alamat: 'Jl. Sudirman No. 78', telepon: '083456789012', tanggalDaftar: '2023-03-20' }
    ],
    
    jenisBarang: [
        { id: 1, nama: 'Plastik PET', hargaBeli: 5000, hargaJual: 6500, satuan: 'kg' },
        { id: 2, nama: 'Plastik HDPE', hargaBeli: 6000, hargaJual: 7500, satuan: 'kg' },
        { id: 3, nama: 'Kertas Koran', hargaBeli: 3000, hargaJual: 4000, satuan: 'kg' },
        { id: 4, nama: 'Kardus', hargaBeli: 2500, hargaJual: 3500, satuan: 'kg' },
        { id: 5, nama: 'Kaleng Aluminium', hargaBeli: 8000, hargaJual: 10000, satuan: 'kg' },
        { id: 6, nama: 'Botol Kaca', hargaBeli: 4000, hargaJual: 5000, satuan: 'kg' },
        { id: 7, nama: 'Besi', hargaBeli: 3500, hargaJual: 4500, satuan: 'kg' },
        { id: 8, nama: 'Tembaga', hargaBeli: 45000, hargaJual: 55000, satuan: 'kg' }
    ],
    
    transaksi: [
        { id: 1, nomorTransaksi: 'TRX001', nasabahId: 1, tanggal: '2023-05-10', items: [
            { jenisBarangId: 1, berat: 5.2, subtotal: 26000 },
            { jenisBarangId: 3, berat: 2.1, subtotal: 6300 }
        ], total: 32300 },
        { id: 2, nomorTransaksi: 'TRX002', nasabahId: 2, tanggal: '2023-05-12', items: [
            { jenisBarangId: 5, berat: 3.8, subtotal: 30400 },
            { jenisBarangId: 2, berat: 1.5, subtotal: 9000 }
        ], total: 39400 },
        { id: 3, nomorTransaksi: 'TRX003', nasabahId: 3, tanggal: '2023-05-15', items: [
            { jenisBarangId: 4, berat: 7.2, subtotal: 18000 },
            { jenisBarangId: 6, berat: 4.1, subtotal: 16400 }
        ], total: 34400 }
    ]
};

// Fungsi untuk mendapatkan data dari localStorage atau menggunakan data contoh
function getData(key) {
    const data = localStorage.getItem(`bankSampah_${key}`);
    if (data) {
        return JSON.parse(data);
    } else {
        // Jika belum ada di localStorage, gunakan data contoh
        localStorage.setItem(`bankSampah_${key}`, JSON.stringify(sampleData[key]));
        return sampleData[key];
    }
}

// Fungsi untuk menyimpan data ke localStorage
function saveData(key, data) {
    localStorage.setItem(`bankSampah_${key}`, JSON.stringify(data));
}

// Fungsi untuk menghasilkan nomor unik
function generateId(dataArray) {
    if (dataArray.length === 0) return 1;
    return Math.max(...dataArray.map(item => item.id)) + 1;
}

// Fungsi untuk format tanggal
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
}

// Fungsi untuk format mata uang
function formatCurrency(amount) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(amount);
}

// Fungsi untuk menampilkan notifikasi
function showNotification(message, type = 'info') {
    // Cek apakah sudah ada notifikasi
    let notificationContainer = document.getElementById('notification-container');
    if (!notificationContainer) {
        notificationContainer = document.createElement('div');
        notificationContainer.id = 'notification-container';
        notificationContainer.className = 'fixed top-4 right-4 z-50 space-y-2';
        document.body.appendChild(notificationContainer);
    }
    
    // Buat elemen notifikasi
    const notification = document.createElement('div');
    let bgColor = 'bg-blue-500';
    
    if (type === 'success') bgColor = 'bg-green-500';
    if (type === 'warning') bgColor = 'bg-yellow-500';
    if (type === 'error') bgColor = 'bg-red-500';
    
    notification.className = `${bgColor} text-white px-6 py-4 rounded-lg shadow-lg max-w-sm transform transition-all duration-300 translate-x-full`;
    notification.innerHTML = `
        <div class="flex items-center">
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'} mr-3"></i>
            <span>${message}</span>
            <button class="ml-auto text-white hover:text-gray-200" onclick="this.parentElement.parentElement.remove()">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `;
    
    notificationContainer.appendChild(notification);
    
    // Animasikan masuk
    setTimeout(() => {
        notification.classList.remove('translate-x-full');
        notification.classList.add('translate-x-0');
    }, 10);
    
    // Hapus setelah 5 detik
    setTimeout(() => {
        if (notification.parentElement) {
            notification.classList.remove('translate-x-0');
            notification.classList.add('translate-x-full');
            setTimeout(() => {
                if (notification.parentElement) {
                    notification.remove();
                }
            }, 300);
        }
    }, 5000);
}

// Fungsi untuk memuat komponen navigasi
function loadNavigation() {
    // Navigation already included in each HTML file
    // This function can be extended for dynamic navigation loading
}

// Inisialisasi aplikasi saat halaman dimuat
document.addEventListener('DOMContentLoaded', function() {
    // Load navigation
    loadNavigation();
    
    // Set tahun copyright otomatis
    const yearElements = document.querySelectorAll('.current-year');
    yearElements.forEach(el => {
        el.textContent = new Date().getFullYear();
    });
    
    // Tambahkan event listener untuk semua tombol dengan kelas "btn-print"
    document.querySelectorAll('.btn-print').forEach(button => {
        button.addEventListener('click', function() {
            window.print();
        });
    });
    
    console.log('Aplikasi Bank Sampah Admin siap digunakan!');
});

// Fungsi untuk validasi input
function validateRequired(inputs) {
    let isValid = true;
    inputs.forEach(input => {
        if (!input.value.trim()) {
            input.classList.add('border-red-500');
            isValid = false;
        } else {
            input.classList.remove('border-red-500');
        }
    });
    return isValid;
}

// Fungsi untuk menghitung total transaksi
function calculateTransactionTotal(items, jenisBarangData) {
    let total = 0;
    items.forEach(item => {
        const barang = jenisBarangData.find(b => b.id === item.jenisBarangId);
        if (barang) {
            total += item.berat * barang.hargaBeli;
        }
    });
    return total;
}

/**
 * Bank Sampah Admin - Aplikasi Dashboard
 * File: js/app.js
 * Berisi fungsi-fungsi umum aplikasi termasuk autentikasi
 */

// Load auth module
const authScript = document.createElement('script');
authScript.src = 'js/auth.js';
document.head.appendChild(authScript);

// Cek login status pada setiap halaman
authScript.onload = function() {
    // Proteksi halaman (kecuali login.html)
    if (!window.location.pathname.includes('login.html')) {
        window.auth.protectPage();
    }
};

// Data contoh untuk aplikasi
const sampleData = {
    // ... data yang sudah ada ...
};

// ... sisa kode yang sudah ada ...