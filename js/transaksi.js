/**
 * Bank Sampah Admin - Transaksi Module
 * File: js/transaksi.js
 * Berisi fungsi-fungsi khusus untuk pengelolaan transaksi
 */

// Konstanta untuk status transaksi
const STATUS_TRANSAKSI = {
    DRAFT: 'draft',
    SELESAI: 'selesai',
    BATAL: 'batal'
};

// Fungsi untuk validasi transaksi
function validasiTransaksi(transaksi) {
    const errors = [];
    
    if (!transaksi.nomor || transaksi.nomor.trim() === '') {
        errors.push('Nomor transaksi harus diisi');
    }
    
    if (!transaksi.tanggal) {
        errors.push('Tanggal transaksi harus diisi');
    }
    
    if (!transaksi.nasabahId || transaksi.nasabahId <= 0) {
        errors.push('Nasabah harus dipilih');
    }
    
    if (!transaksi.items || transaksi.items.length === 0) {
        errors.push('Transaksi harus memiliki minimal satu barang');
    } else {
        // Validasi setiap item
        transaksi.items.forEach((item, index) => {
            if (!item.jenisBarangId || item.jenisBarangId <= 0) {
                errors.push(`Barang ke-${index + 1}: Jenis barang harus dipilih`);
            }
            
            if (!item.berat || item.berat <= 0) {
                errors.push(`Barang ke-${index + 1}: Berat harus lebih dari 0`);
            }
            
            if (!item.hargaBeli || item.hargaBeli <= 0) {
                errors.push(`Barang ke-${index + 1}: Harga beli harus lebih dari 0`);
            }
        });
    }
    
    return errors;
}

// Fungsi untuk menghitung total transaksi
function hitungTotalTransaksiFromItems(items) {
    return items.reduce((total, item) => {
        return total + (item.berat * item.hargaBeli);
    }, 0);
}

// Fungsi untuk mendapatkan summary transaksi
function getSummaryTransaksi(transaksiData) {
    const summary = {
        totalTransaksi: transaksiData.length,
        totalNilai: 0,
        totalBerat: 0,
        transaksiBulanIni: 0,
        nilaiBulanIni: 0
    };
    
    const now = new Date();
    const bulanIni = now.getMonth();
    const tahunIni = now.getFullYear();
    
    transaksiData.forEach(transaksi => {
        if (transaksi.status === STATUS_TRANSAKSI.SELESAI) {
            // Total nilai
            summary.totalNilai += transaksi.total;
            
            // Total berat
            transaksi.items.forEach(item => {
                summary.totalBerat += item.berat;
            });
            
            // Transaksi bulan ini
            const transaksiDate = new Date(transaksi.tanggal);
            if (transaksiDate.getMonth() === bulanIni && transaksiDate.getFullYear() === tahunIni) {
                summary.transaksiBulanIni++;
                summary.nilaiBulanIni += transaksi.total;
            }
        }
    });
    
    return summary;
}

// Fungsi untuk mengekspor data transaksi ke CSV
function eksporTransaksiKeCSV() {
    const transaksiData = JSON.parse(localStorage.getItem('bankSampah_transaksi') || '[]');
    
    if (transaksiData.length === 0) {
        showNotification('Tidak ada data transaksi untuk diekspor', 'warning');
        return;
    }
    
    const headers = ['No', 'Nomor Transaksi', 'Tanggal', 'Nasabah', 'Jenis Barang', 'Berat (kg)', 'Harga Beli/kg', 'Subtotal', 'Total', 'Status'];
    
    const rows = transaksiData.map((transaksi, index) => {
        // Gabungkan semua item dalam satu baris
        const itemsText = transaksi.items.map(item => 
            `${item.jenisBarangNama} (${item.berat}kg)`
        ).join('; ');
        
        // Ambil contoh barang pertama untuk detail (untuk format CSV sederhana)
        const contohItem = transaksi.items[0] || {};
        
        return [
            index + 1,
            `"${transaksi.nomor}"`,
            transaksi.tanggal,
            `"${transaksi.nasabahNama}"`,
            `"${itemsText}"`,
            transaksi.items.reduce((sum, item) => sum + item.berat, 0),
            contohItem.hargaBeli || 0,
            contohItem.subtotal || 0,
            transaksi.total,
            transaksi.status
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
    link.setAttribute('download', `transaksi-bank-sampah-${new Date().toISOString().slice(0,10)}.csv`);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    showNotification('Data transaksi berhasil diekspor ke CSV', 'success');
}

// Fungsi untuk mencari transaksi berdasarkan kriteria
function cariTransaksi(kriteria) {
    const transaksiData = JSON.parse(localStorage.getItem('bankSampah_transaksi') || '[]');
    
    return transaksiData.filter(transaksi => {
        // Filter berdasarkan status
        if (kriteria.status && transaksi.status !== kriteria.status) {
            return false;
        }
        
        // Filter berdasarkan tanggal
        if (kriteria.tanggalDari && transaksi.tanggal < kriteria.tanggalDari) {
            return false;
        }
        
        if (kriteria.tanggalSampai && transaksi.tanggal > kriteria.tanggalSampai) {
            return false;
        }
        
        // Filter berdasarkan nasabah
        if (kriteria.nasabahId && transaksi.nasabahId !== kriteria.nasabahId) {
            return false;
        }
        
        // Filter berdasarkan kata kunci
        if (kriteria.keyword) {
            const keyword = kriteria.keyword.toLowerCase();
            const matchNomor = transaksi.nomor.toLowerCase().includes(keyword);
            const matchNasabah = transaksi.nasabahNama.toLowerCase().includes(keyword);
            const matchBarang = transaksi.items.some(item => 
                item.jenisBarangNama.toLowerCase().includes(keyword)
            );
            
            if (!matchNomor && !matchNasabah && !matchBarang) {
                return false;
            }
        }
        
        return true;
    });
}

// Fungsi untuk mendapatkan transaksi terbaru
function getTransaksiTerbaru(limit = 10) {
    const transaksiData = JSON.parse(localStorage.getItem('bankSampah_transaksi') || '[]');
    
    // Urutkan berdasarkan tanggal (terbaru dulu)
    const sorted = transaksiData.sort((a, b) => {
        return new Date(b.tanggal) - new Date(a.tanggal);
    });
    
    return sorted.slice(0, limit);
}

// Fungsi untuk mendapatkan laporan harian
function getLaporanHarian(tanggal) {
    const transaksiData = JSON.parse(localStorage.getItem('bankSampah_transaksi') || '[]');
    
    const transaksiHariIni = transaksiData.filter(t => 
        t.tanggal === tanggal && t.status === STATUS_TRANSAKSI.SELESAI
    );
    
    const laporan = {
        tanggal: tanggal,
        jumlahTransaksi: transaksiHariIni.length,
        jumlahNasabah: new Set(transaksiHariIni.map(t => t.nasabahId)).size,
        totalNilai: 0,
        totalBerat: 0,
        detailPerJenis: {}
    };
    
    transaksiHariIni.forEach(transaksi => {
        laporan.totalNilai += transaksi.total;
        
        transaksi.items.forEach(item => {
            laporan.totalBerat += item.berat;
            
            // Hitung per jenis barang
            if (!laporan.detailPerJenis[item.jenisBarangId]) {
                laporan.detailPerJenis[item.jenisBarangId] = {
                    nama: item.jenisBarangNama,
                    totalBerat: 0,
                    totalNilai: 0
                };
            }
            
            laporan.detailPerJenis[item.jenisBarangId].totalBerat += item.berat;
            laporan.detailPerJenis[item.jenisBarangId].totalNilai += item.subtotal;
        });
    });
    
    return laporan;
}

// Fungsi untuk menampilkan modal konfirmasi
function showConfirmModal(message, onConfirm, onCancel = null) {
    // Buat modal konfirmasi
    const modalHTML = `
        <div id="confirm-modal" class="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
            <div class="bg-white rounded-xl shadow-lg max-w-md w-full mx-4">
                <div class="p-6">
                    <div class="flex items-center mb-4">
                        <div class="p-2 bg-yellow-100 rounded-lg mr-3">
                            <i class="fas fa-exclamation-triangle text-yellow-600 text-xl"></i>
                        </div>
                        <h3 class="text-lg font-bold">Konfirmasi</h3>
                    </div>
                    <p class="text-gray-700 mb-6">${message}</p>
                    <div class="flex justify-end space-x-2">
                        <button id="confirm-cancel" class="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">Batal</button>
                        <button id="confirm-ok" class="px-4 py-2 bg-primary hover:bg-emerald-600 text-white rounded-lg">OK</button>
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
    document.getElementById('confirm-ok').addEventListener('click', function() {
        document.body.removeChild(modalDiv);
        if (onConfirm) onConfirm();
    });
    
    document.getElementById('confirm-cancel').addEventListener('click', function() {
        document.body.removeChild(modalDiv);
        if (onCancel) onCancel();
    });
    
    // Tutup modal ketika klik di luar
    modalDiv.addEventListener('click', function(e) {
        if (e.target.id === 'confirm-modal') {
            document.body.removeChild(modalDiv);
            if (onCancel) onCancel();
        }
    });
}

// Event listener untuk halaman transaksi
document.addEventListener('DOMContentLoaded', function() {
    // Tambahkan tombol ekspor jika belum ada
    const actionButtons = document.querySelector('.mb-6 .flex');
    if (actionButtons && !document.getElementById('btn-ekspor')) {
        const exportBtn = document.createElement('button');
        exportBtn.id = 'btn-ekspor';
        exportBtn.className = 'ml-2 border border-gray-300 hover:bg-gray-50 text-gray-700 px-4 py-2 rounded-lg';
        exportBtn.innerHTML = '<i class="fas fa-file-export mr-2"></i>Ekspor CSV';
        exportBtn.addEventListener('click', eksporTransaksiKeCSV);
        actionButtons.appendChild(exportBtn);
    }
    
    // Tambahkan event listener untuk tombol batal transaksi
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('btn-batal-transaksi')) {
            const transaksiId = e.target.dataset.id;
            showConfirmModal(
                'Apakah Anda yakin ingin membatalkan transaksi ini?',
                function() {
                    // Logic untuk membatalkan transaksi
                    const transaksiData = JSON.parse(localStorage.getItem('bankSampah_transaksi') || '[]');
                    const index = transaksiData.findIndex(t => t.id == transaksiId);
                    
                    if (index !== -1) {
                        transaksiData[index].status = STATUS_TRANSAKSI.BATAL;
                        localStorage.setItem('bankSampah_transaksi', JSON.stringify(transaksiData));
                        showNotification('Transaksi berhasil dibatalkan', 'success');
                        
                        // Reload data
                        if (typeof loadTransaksiData === 'function') {
                            loadTransaksiData();
                        }
                    }
                }
            );
        }
    });
    
    // Auto-save draft setiap 30 detik
    let autoSaveInterval;
    const modalTransaksi = document.getElementById('modal-transaksi');
    
    if (modalTransaksi) {
        // Mulai auto-save saat modal dibuka
        const observer = new MutationObserver(function(mutations) {
            mutations.forEach(function(mutation) {
                if (mutation.attributeName === 'class') {
                    const isModalOpen = modalTransaksi.classList.contains('flex');
                    
                    if (isModalOpen && !autoSaveInterval) {
                        // Mulai auto-save
                        autoSaveInterval = setInterval(function() {
                            const btnSimpanDraft = document.getElementById('btn-simpan-draft');
                            if (btnSimpanDraft) {
                                console.log('Auto-saving draft...');
                                // Simpan draft tanpa menutup modal
                                // Implementasi sesuai kebutuhan
                            }
                        }, 30000); // Setiap 30 detik
                    } else if (!isModalOpen && autoSaveInterval) {
                        // Hentikan auto-save
                        clearInterval(autoSaveInterval);
                        autoSaveInterval = null;
                    }
                }
            });
        });
        
        observer.observe(modalTransaksi, { attributes: true });
    }
});