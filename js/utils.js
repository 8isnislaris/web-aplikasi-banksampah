// Fungsi utilitas tambahan

// Validasi email
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

// Validasi telepon
function validatePhone(phone) {
    const re = /^[0-9+\-\s()]*$/;
    return re.test(phone) && phone.length >= 10;
}

// Hitung umur
function calculateAge(birthDate) {
    const today = new Date();
    const born = new Date(birthDate);
    let age = today.getFullYear() - born.getFullYear();
    const monthDiff = today.getMonth() - born.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < born.getDate())) {
        age--;
    }
    return age;
}

// Hitung total nilai
function calculateTotal(quantity, price) {
    return quantity * price;
}

// Validasi form input
function validateFormInput(input, type) {
    if (!input || input.trim() === '') {
        return false;
    }

    switch (type) {
        case 'email':
            return validateEmail(input);
        case 'phone':
            return validatePhone(input);
        case 'number':
            return !isNaN(parseFloat(input)) && isFinite(input);
        case 'text':
            return input.trim().length > 0;
        default:
            return true;
    }
}

// Export data ke CSV
function exportToCSV(data, filename) {
    let csv = [];
    if (data.length === 0) {
        console.error('Data kosong');
        return;
    }

    // Header
    const headers = Object.keys(data[0]);
    csv.push(headers.join(','));

    // Rows
    data.forEach(row => {
        const values = headers.map(header => {
            const value = row[header];
            return typeof value === 'string' && value.includes(',') ? `"${value}"` : value;
        });
        csv.push(values.join(','));
    });

    // Create blob dan download
    const csvContent = 'data:text/csv;charset=utf-8,' + csv.join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', filename);
    link.click();
}

// Animasi fade in
function fadeIn(element, duration = 300) {
    element.style.opacity = '0';
    element.style.display = 'block';
    
    let start = Date.now();
    
    function animate() {
        let progress = (Date.now() - start) / duration;
        element.style.opacity = Math.min(progress, 1);
        
        if (progress < 1) {
            requestAnimationFrame(animate);
        }
    }
    
    requestAnimationFrame(animate);
}

// Animasi fade out
function fadeOut(element, duration = 300) {
    element.style.opacity = '1';
    
    let start = Date.now();
    
    function animate() {
        let progress = (Date.now() - start) / duration;
        element.style.opacity = 1 - Math.min(progress, 1);
        
        if (progress < 1) {
            requestAnimationFrame(animate);
        } else {
            element.style.display = 'none';
        }
    }
    
    requestAnimationFrame(animate);
}

// Cek koneksi internet
function checkInternetConnection() {
    return navigator.onLine;
}

// Debug mode
const debugMode = true;
function debug(message, data = null) {
    if (debugMode) {
        console.log(`[DEBUG] ${message}`, data);
    }
}
