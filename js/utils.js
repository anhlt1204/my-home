// Định dạng tiền Việt Nam
function formatCurrency(amount) {
    return new Intl.NumberFormat('vi-VN', { 
        style: 'currency', 
        currency: 'VND' 
    }).format(amount);
}

// Định dạng ngày tháng
function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN');
}

// Định dạng tháng/năm
function formatMonthYear(monthYear) {
    if (!monthYear) return '';
    const [year, month] = monthYear.split('-');
    return `Tháng ${month}/${year}`;
}

// Hiển thị thông báo
function showAlert(message, type = 'success', duration = 3000) {
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.innerHTML = message;
    document.body.appendChild(alert);
    
    setTimeout(() => {
        alert.classList.add('fade-out');
        setTimeout(() => alert.remove(), 500);
    }, duration);
}

// Thêm style cho alert
const alertStyle = document.createElement('style');
alertStyle.textContent = `
.alert {
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 15px;
    border-radius: 5px;
    color: white;
    z-index: 1000;
    opacity: 1;
    transition: opacity 0.5s;
}
.alert-success { background-color: #28a745; }
.alert-error { background-color: #dc3545; }
.alert-warning { background-color: #ffc107; color: #212529; }
.alert-info { background-color: #17a2b8; }
.fade-out { opacity: 0; }
`;
document.head.appendChild(alertStyle);