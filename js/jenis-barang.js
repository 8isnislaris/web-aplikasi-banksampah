/**
 * Bank Sampah Admin - Jenis Barang Module
 * File: js/jenis-barang.js
 * Berisi fungsi-fungsi khusus untuk pengelolaan jenis barang
 */

// Konstanta untuk satuan barang
const SATUAN_BARANG = [
    { value: 'kg', label: 'Kilogram (kg)' },
    { value: 'liter', label: 'Liter' },
    { value: 'buah', label: 'Buah' },
    { value: 'unit', label: 'Unit' },
    { value: 'meter', label: 'Meter' },
    { value: 'gram', label: 'Gram' },
    { value: 'ons', label: 'Ons' }
];

// Fungsi untuk memformat angka ke format mata uang
function formatRupiah(angka) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    }).format(angka);
}

// Fungsi untuk menghitung margin
function hitungMargin(hargaBeli, hargaJual) {
    if (hargaBeli === 0) return 0;
    return ((hargaJual - hargaBeli) / hargaBeli * 100).toFixed(1);
}

// Fungsi untuk mendapatkan warna berdasarkan margin
function getMarginColor(margin) {
    if (margin >= 30) return 'text-green-600 bg-green-50';
    if (margin >= 20) return 'text-green-500 bg-green-50';
    if (margin >= 15) return 'text-yellow-600 bg-yellow-50';
    if (margin >= 10) return 'text-yellow-500 bg-yellow-50';
    if (margin >= 5) return 'text-orange-500 bg-orange-50';
    return 'text-red-600 bg-red-50';
}

// Fungsi untuk validasi input jenis barang
function validasiJenisBarang(data) {
    const errors = [];
    
    if (!data.nama || data.nama.trim() === '') {
        errors.push('Nama jenis barang harus diisi');
    }
    
    if (!data.hargaBeli || data.hargaBeli <= 0) {
        errors.push('Harga beli harus lebih dari 0');
    }
    
    if (!data.hargaJual || data.hargaJual <= 0) {
        errors.push('Harga jual harus lebih dari 0');
    }
    
    if (data.hargaJual <= data.hargaBeli) {
        errors.push('Harga jual harus lebih tinggi dari harga beli');
    }
    
    if (!data.satuan || data.satuan.trim() === '') {
        errors.push('Satuan harus dipilih');
    }
    
    return errors;
}

// Fungsi untuk mengekspor data ke CSV
function eksporDataKeCSV() {
    if (jenisBarangData.length === 0) {
        showNotification('Tidak ada data untuk diekspor', 'warning');
        return;
    }
    
    const headers = ['No', 'Nama Jenis Barang', 'Harga Beli (Rp)', 'Harga Jual (Rp)', 'Margin (%)', 'Satuan', 'Deskripsi'];
    const rows = jenisBarangData.map((item, index) => {
        const margin = hitungMargin(item.hargaBeli, item.hargaJual);
        return [
            index + 1,
            `"${item.nama}"`,
            item.hargaBeli,
            item.hargaJual,
            margin,
            item.satuan,
            `"${item.deskripsi || ''}"`
        ];
    });
    
    const csvContent = [
        headers.join(','),
        ...rows.map(row => row.join(','))
    ].join('\n');
    
    // Buat blob dan download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `jenis-barang-bank-sampah-${new Date().toISOString().slice(0,10)}.csv`);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    showNotification('Data berhasil diekspor ke CSV', 'success');
}

// Fungsi untuk mengurutkan data
function sortJenisBarang(field, direction = 'asc') {
    const sortedData = [...jenisBarangData];
    
    sortedData.sort((a, b) => {
        let valueA = a[field];
        let valueB = b[field];
        
        // Handle string comparison
        if (typeof valueA === 'string') {
            valueA = valueA.toLowerCase();
            valueB = valueB.toLowerCase();
        }
        
        if (valueA < valueB) return direction === 'asc' ? -1 : 1;
        if (valueA > valueB) return direction === 'asc' ? 1 : -1;
        return 0;
    });
    
    return sortedData;
}

// Event listener untuk tombol ekspor (jika ada)
document.addEventListener('DOMContentLoaded', function() {
    // Tambahkan tombol ekspor jika belum ada
    const actionButtons = document.querySelector('.mb-6 .flex');
    if (actionButtons && !document.getElementById('btn-ekspor')) {
        const exportBtn = document.createElement('button');
        exportBtn.id = 'btn-ekspor';
        exportBtn.className = 'ml-2 border border-gray-300 hover:bg-gray-50 text-gray-700 px-4 py-2 rounded-lg';
        exportBtn.innerHTML = '<i class="fas fa-file-export mr-2"></i>Ekspor CSV';
        exportBtn.addEventListener('click', eksporDataKeCSV);
        actionButtons.appendChild(exportBtn);
    }
    
    // Tambahkan tooltip untuk margin
    const table = document.getElementById('table-barang');
    if (table) {
        table.addEventListener('mouseover', function(e) {
            if (e.target.classList.contains('margin-cell')) {
                // Tampilkan tooltip untuk margin
                const marginValue = e.target.textContent;
                const tooltip = document.createElement('div');
                tooltip.className = 'absolute bg-gray-800 text-white text-xs p-2 rounded-lg z-50';
                tooltip.textContent = `Margin: ${marginValue}`;
                tooltip.style.top = `${e.pageY - 40}px`;
                tooltip.style.left = `${e.pageX}px`;
                document.body.appendChild(tooltip);
                
                e.target._tooltip = tooltip;
            }
        });
        
        table.addEventListener('mouseout', function(e) {
            if (e.target.classList.contains('margin-cell') && e.target._tooltip) {
                e.target._tooltip.remove();
                delete e.target._tooltip;
            }
        });
    }
});