// Logika data nasabah
let nasabahList = [];

document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('nasabahForm');
    if (form) {
        form.addEventListener('submit', addNasabah);
        loadNasabah();
    }
});

// Load dan tampilkan data nasabah
function loadNasabah() {
    nasabahList = getFromLocalStorage('nasabah', []);
    displayNasabah();
}

// Tampilkan tabel nasabah
function displayNasabah() {
    const tbody = document.getElementById('nasabahBody');
    if (!tbody) return;

    tbody.innerHTML = '';
    nasabahList.forEach(nasabah => {
        const row = `
            <tr>
                <td>${nasabah.id}</td>
                <td>${nasabah.nama}</td>
                <td>${nasabah.email}</td>
                <td>${nasabah.telepon}</td>
                <td>${nasabah.alamat}</td>
                <td>
                    <button onclick="editNasabah('${nasabah.id}')">Edit</button>
                    <button onclick="deleteNasabah('${nasabah.id}')">Hapus</button>
                </td>
            </tr>
        `;
        tbody.innerHTML += row;
    });

    // Update select di transaksi
    updateNasabahSelect();
}

// Tambah nasabah baru
function addNasabah(e) {
    e.preventDefault();

    const nama = document.getElementById('nama').value;
    const email = document.getElementById('email').value;
    const telepon = document.getElementById('telepon').value;
    const alamat = document.getElementById('alamat').value;

    if (!nama || !email || !telepon || !alamat) {
        showErrorAlert('Semua field harus diisi');
        return;
    }

    const nasabah = {
        id: generateId(),
        nama: nama,
        email: email,
        telepon: telepon,
        alamat: alamat,
        tanggalDaftar: new Date().toLocaleDateString()
    };

    nasabahList.push(nasabah);
    saveToLocalStorage('nasabah', nasabahList);
    showSuccessAlert('Nasabah berhasil ditambahkan');
    clearForm('nasabahForm');
    loadNasabah();
}

// Edit nasabah
function editNasabah(id) {
    const nasabah = nasabahList.find(n => n.id === id);
    if (nasabah) {
        document.getElementById('nama').value = nasabah.nama;
        document.getElementById('email').value = nasabah.email;
        document.getElementById('telepon').value = nasabah.telepon;
        document.getElementById('alamat').value = nasabah.alamat;

        deleteNasabah(id);
    }
}

// Hapus nasabah
function deleteNasabah(id) {
    if (confirm('Yakin ingin menghapus nasabah ini?')) {
        nasabahList = nasabahList.filter(n => n.id !== id);
        saveToLocalStorage('nasabah', nasabahList);
        showSuccessAlert('Nasabah berhasil dihapus');
        loadNasabah();
    }
}

// Update select nasabah di halaman transaksi
function updateNasabahSelect() {
    const select = document.getElementById('nasabahId');
    if (!select) return;

    select.innerHTML = '<option value="">Pilih Nasabah</option>';
    nasabahList.forEach(nasabah => {
        const option = document.createElement('option');
        option.value = nasabah.id;
        option.textContent = nasabah.nama;
        select.appendChild(option);
    });
}
