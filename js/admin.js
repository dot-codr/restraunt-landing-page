// Admin authentication
let isAdminLoggedIn = false;

function checkAdminAuth() {
    const admin = JSON.parse(localStorage.getItem('admin'));
    if (admin && admin.loggedIn) {
        isAdminLoggedIn = true;
        showAdminDashboard();
        loadReservations();
    } else {
        showLoginScreen();
    }
}

function showLoginScreen() {
    document.getElementById('loginScreen').classList.remove('hidden');
    document.getElementById('adminDashboard').classList.add('hidden');
}

function showAdminDashboard() {
    document.getElementById('loginScreen').classList.add('hidden');
    document.getElementById('adminDashboard').classList.remove('hidden');
    document.getElementById('adminName').textContent = 'Admin User';
}

// Handle login
document.getElementById('loginForm')?.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    // Simple authentication (in production, use proper authentication)
    if (username === 'admin' && password === 'password123') {
        localStorage.setItem('admin', JSON.stringify({
            loggedIn: true,
            username: username
        }));
        
        isAdminLoggedIn = true;
        showAdminDashboard();
        loadReservations();
    } else {
        showLoginMessage('Invalid credentials', 'error');
    }
});

function showLoginMessage(message, type) {
    const messageDiv = document.getElementById('loginMessage');
    messageDiv.textContent = message;
    messageDiv.className = 'mt-4 p-2 rounded-sm text-center';
    
    if (type === 'error') {
        messageDiv.classList.add('bg-red-100', 'text-red-700');
    } else {
        messageDiv.classList.add('bg-green-100', 'text-green-700');
    }
    
    messageDiv.classList.remove('hidden');
}

function logout() {
    localStorage.removeItem('admin');
    isAdminLoggedIn = false;
    showLoginScreen();
}

// Reservation management
function loadReservations() {
    let reservations = JSON.parse(localStorage.getItem('reservations')) || [];
    reservations.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    updateStats(reservations);
    renderReservationsTable(reservations);
}

function updateStats(reservations) {
    const total = reservations.length;
    const pending = reservations.filter(r => r.status === 'pending').length;
    const confirmed = reservations.filter(r => r.status === 'confirmed').length;
    const cancelled = reservations.filter(r => r.status === 'cancelled').length;
    
    document.getElementById('totalReservations').textContent = total;
    document.getElementById('pendingReservations').textContent = pending;
    document.getElementById('confirmedReservations').textContent = confirmed;
    document.getElementById('cancelledReservations').textContent = cancelled;
}

function renderReservationsTable(reservations) {
    const filterDate = document.getElementById('filterDate')?.value;
    const filterStatus = document.getElementById('filterStatus')?.value;
    
    let filtered = reservations;
    
    if (filterDate) {
        filtered = filtered.filter(r => r.date === filterDate);
    }
    
    if (filterStatus) {
        filtered = filtered.filter(r => r.status === filterStatus);
    }
    
    const tableBody = document.getElementById('reservationsTable');
    if (!tableBody) return;
    
    if (filtered.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="7" class="p-8 text-center text-gray-500">
                    No reservations found
                </td>
            </tr>
        `;
        return;
    }
    
    tableBody.innerHTML = filtered.map(reservation => `
        <tr class="hover:bg-gray-50">
            <td class="p-3 text-sm text-gray-600">#${reservation.id.toString().slice(-6)}</td>
            <td class="p-3 text-sm font-medium text-gray-800">${reservation.name}</td>
            <td class="p-3 text-sm text-gray-600">
                <div>${formatDate(reservation.date)}</div>
                <div class="text-gray-500">${reservation.time}</div>
            </td>
            <td class="p-3 text-sm text-gray-600">${reservation.partySize}</td>
            <td class="p-3 text-sm text-gray-600">
                <div>${reservation.phone}</div>
                <div class="text-gray-500 text-xs">${reservation.email}</div>
            </td>
            <td class="p-3">
                <span class="px-2 py-1 text-xs rounded-full ${getStatusClass(reservation.status)}">
                    ${reservation.status.charAt(0).toUpperCase() + reservation.status.slice(1)}
                </span>
            </td>
            <td class="p-3">
                <div class="flex space-x-2">
                    <button onclick="viewReservationDetails(${reservation.id})" class="text-blue-600 hover:text-blue-800">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button onclick="updateReservationStatus(${reservation.id}, 'confirmed')" class="text-green-600 hover:text-green-800">
                        <i class="fas fa-check"></i>
                    </button>
                    <button onclick="updateReservationStatus(${reservation.id}, 'cancelled')" class="text-red-600 hover:text-red-800">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

function getStatusClass(status) {
    switch(status) {
        case 'pending': return 'bg-yellow-100 text-yellow-800';
        case 'confirmed': return 'bg-green-100 text-green-800';
        case 'cancelled': return 'bg-red-100 text-red-800';
        default: return 'bg-gray-100 text-gray-800';
    }
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
        weekday: 'short', 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
    });
}

function updateReservationStatus(id, status) {
    let reservations = JSON.parse(localStorage.getItem('reservations')) || [];
    const index = reservations.findIndex(r => r.id === id);
    
    if (index !== -1) {
        reservations[index].status = status;
        localStorage.setItem('reservations', JSON.stringify(reservations));
        loadReservations();
    }
}

function viewReservationDetails(id) {
    let reservations = JSON.parse(localStorage.getItem('reservations')) || [];
    const reservation = reservations.find(r => r.id === id);
    
    if (reservation) {
        const detailsDiv = document.getElementById('reservationDetails');
        detailsDiv.innerHTML = `
            <div class="grid grid-cols-2 gap-4">
                <div>
                    <label class="text-gray-600 text-sm">Name</label>
                    <p class="font-medium">${reservation.name}</p>
                </div>
                <div>
                    <label class="text-gray-600 text-sm">Email</label>
                    <p class="font-medium">${reservation.email}</p>
                </div>
                <div>
                    <label class="text-gray-600 text-sm">Phone</label>
                    <p class="font-medium">${reservation.phone}</p>
                </div>
                <div>
                    <label class="text-gray-600 text-sm">Party Size</label>
                    <p class="font-medium">${reservation.partySize}</p>
                </div>
                <div>
                    <label class="text-gray-600 text-sm">Date</label>
                    <p class="font-medium">${formatDate(reservation.date)}</p>
                </div>
                <div>
                    <label class="text-gray-600 text-sm">Time</label>
                    <p class="font-medium">${reservation.time}</p>
                </div>
                <div class="col-span-2">
                    <label class="text-gray-600 text-sm">Status</label>
                    <p class="font-medium">
                        <span class="px-2 py-1 text-xs rounded-full ${getStatusClass(reservation.status)}">
                            ${reservation.status.charAt(0).toUpperCase() + reservation.status.slice(1)}
                        </span>
                    </p>
                </div>
                ${reservation.specialRequests ? `
                <div class="col-span-2">
                    <label class="text-gray-600 text-sm">Special Requests</label>
                    <p class="font-medium">${reservation.specialRequests}</p>
                </div>
                ` : ''}
                <div class="col-span-2">
                    <label class="text-gray-600 text-sm">Reservation Made</label>
                    <p class="font-medium">${new Date(reservation.createdAt).toLocaleString()}</p>
                </div>
            </div>
        `;
        
        document.getElementById('detailsModal').classList.remove('hidden');
    }
}

function closeDetailsModal() {
    document.getElementById('detailsModal').classList.add('hidden');
}

function refreshReservations() {
    loadReservations();
}

// Add event listeners for filters
document.addEventListener('DOMContentLoaded', function() {
    const filterDate = document.getElementById('filterDate');
    const filterStatus = document.getElementById('filterStatus');
    
    if (filterDate) {
        filterDate.addEventListener('change', loadReservations);
    }
    
    if (filterStatus) {
        filterStatus.addEventListener('change', loadReservations);
    }
});