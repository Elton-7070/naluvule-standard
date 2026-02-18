// Mobile Menu Toggle
const toggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");

toggle.addEventListener("click", () => {
    navLinks.classList.toggle("active");
});

// Adjust page top padding to match the fixed navbar height
function adjustLayoutForNavbar() {
    const nav = document.querySelector('.navbar');
    if (!nav) return;
    const height = nav.offsetHeight;
    // set CSS variable so CSS can use it (for mobile menu top, etc.)
    document.documentElement.style.setProperty('--nav-height', height + 'px');
    // also set body padding to prevent content from being hidden under fixed navbar
    document.body.style.paddingTop = height + 'px';
}

// Run on load and resize so layout stays consistent
window.addEventListener('load', adjustLayoutForNavbar);
window.addEventListener('resize', adjustLayoutForNavbar);
// also run once immediately in case script executes after load
adjustLayoutForNavbar();

// Smooth Scroll
document.querySelectorAll("a[href^='#']").forEach(anchor => {
    anchor.addEventListener("click", function(e) {
        e.preventDefault();
        document.querySelector(this.getAttribute("href"))
            .scrollIntoView({ behavior: "smooth" });
    });
});

// Dropdown toggle behavior (accessibility + keyboard)
document.querySelectorAll('.has-dropdown').forEach(menu => {
    const button = menu.querySelector('.dropdown-toggle');
    const submenu = menu.querySelector('.dropdown');
    const menuItems = submenu ? Array.from(submenu.querySelectorAll('a')) : [];

    if (!button || !submenu) return;

    // Toggle click
    button.addEventListener('click', (e) => {
        const isOpen = button.getAttribute('aria-expanded') === 'true';
        if (isOpen) {
            submenu.classList.remove('show');
            button.setAttribute('aria-expanded', 'false');
        } else {
            // close other open submenus
            document.querySelectorAll('.dropdown.show').forEach(d => d.classList.remove('show'));
            document.querySelectorAll('.dropdown-toggle[aria-expanded]')
                .forEach(b => b.setAttribute('aria-expanded', 'false'));
            submenu.classList.add('show');
            button.setAttribute('aria-expanded', 'true');
            // focus first item for keyboard users
            setTimeout(() => { menuItems[0] && menuItems[0].focus(); }, 0);
        }
        e.stopPropagation();
    });

    // Keyboard on button
    button.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            submenu.classList.add('show');
            button.setAttribute('aria-expanded', 'true');
            menuItems[0] && menuItems[0].focus();
        }
        if (e.key === 'ArrowUp') {
            e.preventDefault();
            submenu.classList.add('show');
            button.setAttribute('aria-expanded', 'true');
            menuItems[menuItems.length-1] && menuItems[menuItems.length-1].focus();
        }
        if (e.key === 'Escape') {
            submenu.classList.remove('show');
            button.setAttribute('aria-expanded', 'false');
            button.focus();
        }
    });

    // Keyboard navigation inside submenu
    menuItems.forEach((item, idx) => {
        item.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowDown') {
                e.preventDefault();
                const next = menuItems[(idx+1) % menuItems.length]; next.focus();
            }
            if (e.key === 'ArrowUp') {
                e.preventDefault();
                const prev = menuItems[(idx-1 + menuItems.length) % menuItems.length]; prev.focus();
            }
            if (e.key === 'Home') { e.preventDefault(); menuItems[0].focus(); }
            if (e.key === 'End') { e.preventDefault(); menuItems[menuItems.length-1].focus(); }
            if (e.key === 'Escape') {
                submenu.classList.remove('show');
                button.setAttribute('aria-expanded', 'false');
                button.focus();
            }
        });
    });
});

// Close dropdowns when clicking outside
document.addEventListener('click', (e) => {
    if (!e.target.closest('.has-dropdown')) {
        document.querySelectorAll('.dropdown.show').forEach(d => d.classList.remove('show'));
        document.querySelectorAll('.dropdown-toggle[aria-expanded]')
            .forEach(b => b.setAttribute('aria-expanded', 'false'));
    }
});

// Contact form submission (client-side only)
const contactForm = document.getElementById('contactForm');
if (contactForm) {
    const messageBox = document.getElementById('contactMessage');
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        // Basic validation
        const name = contactForm.querySelector('#fullname');
        const email = contactForm.querySelector('#email');
        const message = contactForm.querySelector('#message');

        if (!name.value.trim() || !email.value.trim() || !message.value.trim()) {
            showContactMessage('Please fill in the required fields (name, email, message).', false);
            return;
        }

        // Simulate successful send (replace with real submission in production)
        showContactMessage('Thanks — your message has been received. We will contact you shortly.', true);
        contactForm.reset();
    });

    function showContactMessage(text, success) {
        if (!messageBox) return;
        messageBox.textContent = text;
        messageBox.classList.add('show');
        messageBox.setAttribute('aria-hidden', 'false');
        if (success) { messageBox.style.background = '#ecfdf5'; messageBox.style.color = '#065f46'; }
        else { messageBox.style.background = '#fff5f5'; messageBox.style.color = '#7f1d1d'; }
        // Auto-hide after 6s
        setTimeout(() => { messageBox.classList.remove('show'); messageBox.setAttribute('aria-hidden', 'true'); }, 6000);
    }
}

// Initialize GLightbox if available for gallery lightbox
document.addEventListener('DOMContentLoaded', () => {
    if (typeof GLightbox !== 'undefined') {
        try {
            const lightbox = GLightbox({ selector: '.glightbox' });
        } catch (err) {
            // fail silently if GLightbox not loaded
            console.warn('GLightbox init failed', err);
        }
    }
});

// Newsletter form handler (client-side simulation)
const newsletterForm = document.getElementById('newsletterForm');
if (newsletterForm) {
    const newsletterMsg = document.getElementById('newsletterMessage');
    newsletterForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const emailInput = document.getElementById('newsletterEmail');
        if (!emailInput.value || !emailInput.value.includes('@')) {
            showNews('Please enter a valid email address.', false);
            return;
        }
        showNews('Thanks for subscribing to our newsletter!', true);
        newsletterForm.reset();
    });

    function showNews(text, success) {
        if (!newsletterMsg) return;
        newsletterMsg.textContent = text;
        newsletterMsg.classList.add('show');
        newsletterMsg.setAttribute('aria-hidden', 'false');
        setTimeout(() => { newsletterMsg.classList.remove('show'); newsletterMsg.setAttribute('aria-hidden', 'true'); }, 5000);
    }
}

/* Split-hero carousel (right side of hero) */
(() => {
    const carousel = document.getElementById('heroSplitCarousel');
    if (!carousel) return;
    const slides = Array.from(carousel.querySelectorAll('.slide-img'));
    const prev = document.getElementById('splitPrev');
    const next = document.getElementById('splitNext');
    const indicators = Array.from(carousel.querySelectorAll('.indicator'));
    let current = 0;
    let timer = null;
    const AUTO = 5000;

    function show(i) {
        slides.forEach((s, idx) => s.classList.toggle('active', idx === i));
        indicators.forEach((ind, idx) => ind.classList.toggle('active', idx === i));
        current = i;
    }

    function nextSlide() { show((current + 1) % slides.length); }
    function prevSlide() { show((current - 1 + slides.length) % slides.length); }

    next && next.addEventListener('click', () => { nextSlide(); reset(); });
    prev && prev.addEventListener('click', () => { prevSlide(); reset(); });

    indicators.forEach((btn, idx) => btn.addEventListener('click', () => { show(idx); reset(); }));

    function start() { timer = setInterval(nextSlide, AUTO); }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    function reset() { stop(); start(); }

    carousel.addEventListener('mouseenter', stop);
    carousel.addEventListener('mouseleave', start);
    carousel.addEventListener('focusin', stop);
    carousel.addEventListener('focusout', start);

    document.addEventListener('keydown', (e) => {
        if (document.activeElement && carousel.contains(document.activeElement)) return; // let focused elements handle
        if (e.key === 'ArrowRight') nextSlide();
        if (e.key === 'ArrowLeft') prevSlide();
    });

    // init
    show(0);
    start();
})();
