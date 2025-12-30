// Mobile menu toggle with improved handling
document.addEventListener('DOMContentLoaded', function() {
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');

    if (mobileMenuBtn && mobileMenu) {
        mobileMenuBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            mobileMenu.classList.toggle('hidden');
        });

        // Close mobile menu when clicking outside or on a link
        document.addEventListener('click', function(event) {
            if (!mobileMenu.contains(event.target) && !mobileMenuBtn.contains(event.target)) {
                mobileMenu.classList.add('hidden');
            }
        });

        // Close mobile menu when clicking on links
        mobileMenu.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                mobileMenu.classList.add('hidden');
            });
        });
    }

    // Handle reservation form submission
    const reservationForm = document.getElementById('reservationForm');
    if (reservationForm) {
        reservationForm.addEventListener('submit', handleReservation);
    }

    // Close modal when clicking outside
    const menuModal = document.getElementById('menuModal');
    if (menuModal) {
        menuModal.addEventListener('click', function(e) {
            if (e.target === this) {
                closeMenuModal();
            }
        });
    }

    // Add smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            e.preventDefault();
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                window.scrollTo({
                    top: targetElement.offsetTop - 80,
                    behavior: 'smooth'
                });
            }
        });
    });

    // Load reservations for admin (if on admin page)
    if (window.location.pathname.includes('admin.html')) {
        checkAdminAuth();
    }
});

// Enhanced reservation handling
function handleReservation(e) {
    e.preventDefault();
    
    const form = e.target;
    const formData = new FormData(form);
    const name = formData.get('name') || document.getElementById('name').value;
    const email = formData.get('email') || document.getElementById('email').value;
    const date = formData.get('date') || document.getElementById('date').value;
    const time = formData.get('time') || document.getElementById('time').value;
    const partySize = formData.get('partySize') || document.getElementById('partySize').value;
    const phone = formData.get('phone') || document.getElementById('phone').value;
    const specialRequests = formData.get('specialRequests') || document.getElementById('specialRequests').value;
    
    // Basic validation
    if (!name || !email || !date || !time || !partySize || !phone) {
        showMessage('Please fill in all required fields.', 'error');
        return;
    }
    
    // Create reservation object
    const reservation = {
        id: Date.now(),
        name,
        email,
        date,
        time,
        partySize,
        phone,
        specialRequests,
        status: 'pending',
        createdAt: new Date().toISOString()
    };
    
    // Save to localStorage
    saveReservation(reservation);
    
    // Show success message
    showMessage('Reservation submitted successfully! We will contact you soon.', 'success');
    
    // Reset form
    form.reset();
    
    // Set default date to tomorrow
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dateInput = document.getElementById('date');
    if (dateInput) {
        dateInput.value = tomorrow.toISOString().split('T')[0];
    }
}

function saveReservation(reservation) {
    try {
        let reservations = JSON.parse(localStorage.getItem('reservations')) || [];
        reservations.push(reservation);
        localStorage.setItem('reservations', JSON.stringify(reservations));
        console.log('Reservation saved:', reservation);
    } catch (error) {
        console.error('Error saving reservation:', error);
    }
}

function showMessage(message, type = 'success') {
    const messageDiv = document.getElementById('formMessage');
    if (!messageDiv) return;
    
    messageDiv.textContent = message;
    messageDiv.className = 'mt-4 p-4 rounded-lg text-center font-medium';
    
    if (type === 'success') {
        messageDiv.classList.add('bg-green-100', 'text-green-700', 'border', 'border-green-200');
    } else {
        messageDiv.classList.add('bg-red-100', 'text-red-700', 'border', 'border-red-200');
    }
    
    messageDiv.classList.remove('hidden');
    
    // Scroll to message
    messageDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
    
    setTimeout(() => {
        messageDiv.classList.add('hidden');
    }, 5000);
}

// Enhanced navigation functions
function scrollToReservations() {
    const reservationsSection = document.getElementById('reservations');
    if (reservationsSection) {
        window.scrollTo({
            top: reservationsSection.offsetTop - 80,
            behavior: 'smooth'
        });
    }
}

// Enhanced full menu modal
function showFullMenu() {
    const menuModal = document.getElementById('menuModal');
    const menuContent = document.getElementById('menuContent');
    
    if (!menuModal || !menuContent) return;
    
    const menu = {
        "Appetizers": [
            { name: "Foie Gras Terrine", description: "With fig compote and brioche toast", price: "$24" },
            { name: "Lobster Bisque", description: "Creamy soup with fresh lobster meat", price: "$18" },
            { name: "Burrata", description: "With heirloom tomatoes and basil oil", price: "$16" },
            { name: "Tuna Tartare", description: "Fresh tuna with avocado and citrus", price: "$22" }
        ],
        "Main Courses": [
            { name: "Duck Confit", description: "Slow-cooked duck leg with seasonal vegetables", price: "$32" },
            { name: "Filet Mignon", description: "8oz beef tenderloin with truffle mashed potatoes", price: "$42" },
            { name: "Truffle Risotto", description: "Arborio rice with black truffle and wild mushrooms", price: "$28" },
            { name: "Sea Bass", description: "Pan-seared with lemon butter sauce", price: "$34" },
            { name: "Vegetable Wellington", description: "Seasonal vegetables in puff pastry", price: "$26" }
        ],
        "Desserts": [
            { name: "Chocolate Soufflé", description: "With vanilla bean ice cream", price: "$14" },
            { name: "Crème Brûlée", description: "Classic vanilla bean custard", price: "$12" },
            { name: "Cheese Selection", description: "Assortment of fine French cheeses", price: "$18" },
            { name: "Apple Tarte Tatin", description: "Caramelized apple tart", price: "$13" }
        ],
        "Wine Pairings": [
            { name: "Chardonnay", description: "French, 2019", price: "$14/glass" },
            { name: "Pinot Noir", description: "California, 2020", price: "$16/glass" },
            { name: "Cabernet Sauvignon", description: "Napa Valley, 2018", price: "$18/glass" }
        ]
    };
    
    let html = '';
    for (const [category, items] of Object.entries(menu)) {
        html += `
            <div class="mb-8">
                <h4 class="heading-font text-xl md:text-2xl font-bold text-amber-700 mb-4 pb-2 border-b">${category}</h4>
                <div class="space-y-4">
                    ${items.map(item => `
                        <div class="flex flex-col sm:flex-row sm:justify-between sm:items-start border-b pb-3">
                            <div class="mb-2 sm:mb-0">
                                <h5 class="font-semibold text-gray-800 text-lg">${item.name}</h5>
                                <p class="text-gray-600 text-sm md:text-base">${item.description}</p>
                            </div>
                            <span class="text-amber-700 font-bold text-lg">${item.price}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }
    
    menuContent.innerHTML = html;
    menuModal.classList.remove('hidden');
    document.body.style.overflow = 'hidden'; // Prevent background scrolling
}

function closeMenuModal() {
    const menuModal = document.getElementById('menuModal');
    if (menuModal) {
        menuModal.classList.add('hidden');
        document.body.style.overflow = 'auto'; // Restore scrolling
    }
}

// Keyboard support for modals
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        closeMenuModal();
    }
});

// Add responsive form validation styling
document.querySelectorAll('input, select, textarea').forEach(element => {
    element.addEventListener('invalid', function(e) {
        e.preventDefault();
        this.classList.add('border-red-500');
        showMessage('Please fill in all required fields correctly.', 'error');
    });
    
    element.addEventListener('input', function() {
        this.classList.remove('border-red-500');
    });
});