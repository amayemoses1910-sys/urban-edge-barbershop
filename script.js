const themeToggle = document.getElementById('themeToggle');
const themeColorMeta = document.getElementById('themeColorMeta');

function updateThemeUI() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    
    // Update button icon
    if (themeToggle) {
        themeToggle.textContent = currentTheme === 'dark' ? '☀️' : '🌙';
    }
    
    // Update browser title bar to match the header background
    if (themeColorMeta) {
        themeColorMeta.setAttribute('content', currentTheme === 'dark' ? '#1a1a1a' : '#111111');
    }
}

// Run on page load
updateThemeUI();

// Handle toggle click
if (themeToggle) {
    themeToggle.addEventListener('click', () => {
        let theme = document.documentElement.getAttribute('data-theme');
        if (theme === 'dark') {
            document.documentElement.setAttribute('data-theme', 'light');
            localStorage.setItem('theme', 'light');
        } else {
            document.documentElement.setAttribute('data-theme', 'dark');
            localStorage.setItem('theme', 'dark');
        }
        updateThemeUI();
    });
}

// Mobile menu toggle
const burger = document.getElementById('burger');
const navLinks = document.getElementById('navLinks');

if (burger && navLinks) {
    burger.addEventListener('click', () => {
        navLinks.classList.toggle('active');
    });
}

// Booking Form Submission Handler - creates a Stripe Checkout session for the deposit
const bookingForm = document.getElementById('bookingForm');
const formMessage = document.getElementById('formMessage');
const bookingSubmitBtn = document.getElementById('bookingSubmitBtn');

// Show a message if the user cancelled payment and was redirected back
if (formMessage) {
    const params = new URLSearchParams(window.location.search);
    if (params.get('payment') === 'cancelled') {
        formMessage.textContent = "Payment was cancelled - your booking wasn't completed. Please try again when you're ready.";
        formMessage.style.color = "#c0392b";
    }
}

if (bookingForm && formMessage) {
    bookingForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const name = document.getElementById('name').value;
        const email = document.getElementById('email').value;
        const service = document.getElementById('service').value;
        const date = document.getElementById('date').value;

        formMessage.style.color = "var(--text-color)";
        formMessage.textContent = "Redirecting you to secure payment...";
        if (bookingSubmitBtn) bookingSubmitBtn.disabled = true;

        try {
            const response = await fetch('/.netlify/functions/create-checkout-session', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, service, date }),
            });

            if (!response.ok) {
                throw new Error('Failed to create checkout session');
            }

            const data = await response.json();
            window.location.href = data.url; // redirect to Stripe Checkout
        } catch (err) {
            console.error(err);
            formMessage.textContent = "Sorry, something went wrong starting your payment. Please try again.";
            formMessage.style.color = "#c0392b";
            if (bookingSubmitBtn) bookingSubmitBtn.disabled = false;
        }
    });
}