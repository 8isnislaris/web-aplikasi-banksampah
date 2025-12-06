/**
 * Bank Sampah Admin - Authentication Module
 * File: js/auth.js
 * Sistem autentikasi untuk dashboard admin
 */

// Konstanta untuk roles
const USER_ROLES = {
    ADMIN: 'admin',
    OPERATOR: 'operator',
    VIEWER: 'viewer'
};

// Konstanta untuk permissions
const PERMISSIONS = {
    // Admin memiliki semua akses
    ADMIN: ['*'],
    
    // Operator dapat mengelola data tetapi tidak menghapus
    OPERATOR: [
        'view_dashboard',
        'manage_nasabah',
        'add_nasabah',
        'edit_nasabah',
        'manage_jenis_barang',
        'add_jenis_barang',
        'edit_jenis_barang',
        'manage_transaksi',
        'add_transaksi',
        'edit_transaksi',
        'view_laporan',
        'print_struk',
        'view_profile'
    ],
    
    // Viewer hanya dapat melihat
    VIEWER: [
        'view_dashboard',
        'view_nasabah',
        'view_jenis_barang',
        'view_transaksi',
        'view_laporan',
        'view_profile'
    ]
};

// Fungsi untuk memeriksa status login
function checkLogin() {
    const session = localStorage.getItem('bankSampahSession');
    
    if (!session) {
        return false;
    }
    
    try {
        const sessionData = JSON.parse(session);
        
        // Cek apakah session masih valid (24 jam)
        const loginTime = new Date(sessionData.loginTime);
        const currentTime = new Date();
        const hoursDiff = (currentTime - loginTime) / (1000 * 60 * 60);
        
        if (hoursDiff > 24) {
            // Session expired
            logout();
            return false;
        }
        
        return sessionData.isLoggedIn === true;
    } catch (e) {
        return false;
    }
}

// Fungsi untuk mendapatkan data user
function getUserData() {
    const session = localStorage.getItem('bankSampahSession');
    
    if (!session) {
        return null;
    }
    
    try {
        return JSON.parse(session);
    } catch (e) {
        return null;
    }
}

// Fungsi untuk logout
function logout() {
    localStorage.removeItem('bankSampahSession');
    window.location.href = 'login.html';
}

// Fungsi untuk memeriksa permission
function hasPermission(permission) {
    const userData = getUserData();
    
    if (!userData) {
        return false;
    }
    
    const userRole = userData.role;
    
    // Admin memiliki semua permission
    if (userRole === USER_ROLES.ADMIN) {
        return true;
    }
    
    // Cek permission berdasarkan role
    const rolePermissions = PERMISSIONS[userRole.toUpperCase()] || [];
    
    return rolePermissions.includes(permission) || rolePermissions.includes('*');
}

// Fungsi untuk memproteksi halaman
function protectPage(requiredPermission = null) {
    // Cek apakah user sudah login
    if (!checkLogin()) {
        window.location.href = 'login.html';
        return;
    }
    
    // Cek permission jika diperlukan
    if (requiredPermission && !hasPermission(requiredPermission)) {
        showAccessDenied();
        return;
    }
    
    // Update UI berdasarkan user role
    updateUIForUserRole();
}

// Fungsi untuk menampilkan akses ditolak
function showAccessDenied() {
    const mainContent = document.querySelector('main');
    if (mainContent) {
        mainContent.innerHTML = `
            <div class="flex flex-col items-center justify-center h-screen">
                <div class="bg-red-100 border border-red-400 text-red-700 px-8 py-6 rounded-xl max-w-lg text-center">
                    <i class="fas fa-ban text-5xl mb-4"></i>
                    <h2 class="text-2xl font-bold mb-4">Akses Ditolak</h2>
                    <p class="mb-6">Anda tidak memiliki izin untuk mengakses halaman ini.</p>
                    <div class="space-x-4">
                        <a href="index.html" class="bg-primary hover:bg-emerald-600 text-white px-6 py-2 rounded-lg">
                            Kembali ke Dashboard
                        </a>
                        <button onclick="logout()" class="bg-gray-200 hover:bg-gray-300 text-gray-800 px-6 py-2 rounded-lg">
                            Logout
                        </button>
                    </div>
                </div>
            </div>
        `;
    }
}

// Fungsi untuk update UI berdasarkan role user
function updateUIForUserRole() {
    const userData = getUserData();
    
    if (!userData) return;
    
    // Update user info di sidebar
    const userInfoElements = document.querySelectorAll('.user-info');
    userInfoElements.forEach(el => {
        if (el.querySelector('.user-name')) {
            el.querySelector('.user-name').textContent = userData.name;
        }
        
        if (el.querySelector('.user-role')) {
            let roleText = 'Administrator';
            if (userData.role === USER_ROLES.OPERATOR) roleText = 'Operator';
            if (userData.role === USER_ROLES.VIEWER) roleText = 'Viewer';
            
            el.querySelector('.user-role').textContent = roleText;
        }
        
        // Update avatar berdasarkan nama
        if (el.querySelector('.user-avatar')) {
            const avatar = el.querySelector('.user-avatar');
            let bgColor = '10b981'; // Default hijau untuk admin
            
            if (userData.role === USER_ROLES.OPERATOR) bgColor = '3b82f6'; // Biru
            if (userData.role === USER_ROLES.VIEWER) bgColor = 'f59e0b'; // Kuning
            
            avatar.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(userData.name)}&background=${bgColor}&color=fff`;
        }
    });
    
    // Sembunyikan/munculkan menu berdasarkan role
    if (userData.role !== USER_ROLES.ADMIN) {
        // Sembunyikan menu pengaturan jika bukan admin
        const settingsMenu = document.querySelector('a[href="pengaturan.html"]');
        if (settingsMenu) settingsMenu.style.display = 'none';
    }
    
    if (userData.role === USER_ROLES.VIEWER) {
        // Viewer hanya bisa melihat, tidak bisa edit/hapus
        document.querySelectorAll('.btn-edit, .btn-delete, .btn-add').forEach(btn => {
            btn.style.display = 'none';
        });
    }
}

// Fungsi untuk membuat session
function createSession(username, role, name) {
    const sessionData = {
        isLoggedIn: true,
        username: username,
        role: role,
        name: name,
        loginTime: new Date().toISOString()
    };
    
    localStorage.setItem('bankSampahSession', JSON.stringify(sessionData));
}

// Fungsi untuk validasi form login
function validateLoginForm(username, password) {
    const errors = [];
    
    if (!username || username.trim() === '') {
        errors.push('Username harus diisi');
    }
    
    if (!password || password.trim() === '') {
        errors.push('Password harus diisi');
    }
    
    if (username.length < 3) {
        errors.push('Username minimal 3 karakter');
    }
    
    if (password.length < 6) {
        errors.push('Password minimal 6 karakter');
    }
    
    return errors;
}

// Fungsi untuk menampilkan modal timeout
function showSessionTimeoutWarning() {
    // Cek waktu session
    const session = localStorage.getItem('bankSampahSession');
    
    if (!session) return;
    
    try {
        const sessionData = JSON.parse(session);
        const loginTime = new Date(sessionData.loginTime);
        const currentTime = new Date();
        const minutesDiff = (currentTime - loginTime) / (1000 * 60);
        
        // Jika sudah 23 jam 50 menit (10 menit sebelum timeout), tampilkan peringatan
        if (minutesDiff >= 1430 && minutesDiff < 1440) {
            // Buat modal peringatan
            const modalHTML = `
                <div id="session-warning-modal" class="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
                    <div class="bg-white rounded-xl shadow-lg max-w-md w-full mx-4">
                        <div class="p-6">
                            <div class="flex items-center mb-4">
                                <div class="p-2 bg-yellow-100 rounded-lg mr-3">
                                    <i class="fas fa-clock text-yellow-600 text-xl"></i>
                                </div>
                                <h3 class="text-xl font-bold">Session Akan Berakhir</h3>
                            </div>
                            <p class="text-gray-700 mb-6">
                                Session Anda akan berakhir dalam 10 menit. Silakan simpan pekerjaan Anda atau login kembali.
                            </p>
                            <div class="flex justify-end space-x-2">
                                <button id="extend-session" class="px-4 py-2 bg-primary text-white rounded-lg">Perpanjang Session</button>
                                <button id="logout-now" class="px-4 py-2 border border-gray-300 rounded-lg">Logout Sekarang</button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            
            // Tambahkan modal ke body jika belum ada
            if (!document.getElementById('session-warning-modal')) {
                const modalDiv = document.createElement('div');
                modalDiv.innerHTML = modalHTML;
                document.body.appendChild(modalDiv);
                
                // Event listeners
                document.getElementById('extend-session').addEventListener('click', function() {
                    // Perpanjang session
                    sessionData.loginTime = new Date().toISOString();
                    localStorage.setItem('bankSampahSession', JSON.stringify(sessionData));
                    
                    // Tutup modal
                    document.body.removeChild(modalDiv);
                    
                    // Tampilkan notifikasi
                    showNotification('Session diperpanjang', 'success');
                });
                
                document.getElementById('logout-now').addEventListener('click', function() {
                    logout();
                });
            }
        }
    } catch (e) {
        // Error parsing session, ignore
    }
}

// Fungsi untuk menampilkan modal konfirmasi logout
function showLogoutConfirmation() {
    const modalHTML = `
        <div id="logout-modal" class="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
            <div class="bg-white rounded-xl shadow-lg max-w-sm w-full mx-4">
                <div class="p-6">
                    <div class="flex items-center mb-4">
                        <div class="p-2 bg-blue-100 rounded-lg mr-3">
                            <i class="fas fa-sign-out-alt text-blue-600 text-xl"></i>
                        </div>
                        <h3 class="text-xl font-bold">Konfirmasi Logout</h3>
                    </div>
                    <p class="text-gray-700 mb-6">Apakah Anda yakin ingin logout dari sistem?</p>
                    <div class="flex justify-end space-x-2">
                        <button id="cancel-logout" class="px-4 py-2 border border-gray-300 rounded-lg">Batal</button>
                        <button id="confirm-logout" class="px-4 py-2 bg-primary text-white rounded-lg">Ya, Logout</button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Tambahkan modal ke body
    const modalDiv = document.createElement('div');
    modalDiv.innerHTML = modalHTML;
    document.body.appendChild(modalDiv);
    
    // Event listeners
    document.getElementById('cancel-logout').addEventListener('click', function() {
        document.body.removeChild(modalDiv);
    });
    
    document.getElementById('confirm-logout').addEventListener('click', function() {
        logout();
    });
    
    // Tutup modal ketika klik di luar
    modalDiv.addEventListener('click', function(e) {
        if (e.target.id === 'logout-modal') {
            document.body.removeChild(modalDiv);
        }
    });
}

// Event listener untuk halaman yang sudah login
document.addEventListener('DOMContentLoaded', function() {
    // Cek session setiap 5 menit
    setInterval(checkLogin, 5 * 60 * 1000);
    
    // Cek session timeout warning setiap menit
    setInterval(showSessionTimeoutWarning, 60 * 1000);
    
    // Tambahkan event listener untuk logout button
    const logoutButtons = document.querySelectorAll('.btn-logout');
    logoutButtons.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            showLogoutConfirmation();
        });
    });
    
    // Update waktu login di UI
    const userData = getUserData();
    if (userData && userData.loginTime) {
        const loginTime = new Date(userData.loginTime);
        const timeElements = document.querySelectorAll('.login-time');
        timeElements.forEach(el => {
            el.textContent = loginTime.toLocaleString('id-ID', {
                day: '2-digit',
                month: 'long',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        });
    }
});

// Export fungsi untuk digunakan di file lain
window.auth = {
    checkLogin,
    getUserData,
    logout,
    hasPermission,
    protectPage,
    createSession,
    validateLoginForm,
    USER_ROLES,
    PERMISSIONS
};