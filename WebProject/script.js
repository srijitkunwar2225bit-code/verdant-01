window.addEventListener('load', function () {
    if (window.location.hash) {
        window.scrollTo(0, 0);
        history.replaceState(null, '', window.location.pathname);
    }
    var FORMSPREE_ID = 'mreolaeg';
    var fy = document.getElementById('footerYear');
    if (fy) fy.textContent = new Date().getFullYear();

    revealOnScroll();
    animateStats();
});

window.addEventListener('scroll', function () {
    updateScrollBar();
    updateNavbar();
    revealOnScroll();
    animateStats();
    highlightNav();
});

function updateScrollBar() {
    var bar = document.getElementById('scrollProgress');
    if (!bar) return;
    var total = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (total > 0 ? (window.scrollY / total) * 100 : 0) + '%';
}

var navbar = document.getElementById('navbar');
function updateNavbar() {
    if (!navbar) return;
    navbar.classList.toggle('scrolled', window.scrollY > 50);
}

var hamburger  = document.getElementById('hamburger');
var mobileMenu = document.getElementById('mobileMenu');

if (hamburger) {
    hamburger.addEventListener('click', function () {
        hamburger.classList.toggle('hamburger-open');
        mobileMenu && mobileMenu.classList.toggle('hidden');
    });
}

// Close mobile menu when a link is clicked
document.querySelectorAll('.nav-link').forEach(function (link) {
    link.addEventListener('click', function (e) {
        var href = this.getAttribute('href');
        if (href && href.startsWith('#')) {
            e.preventDefault();
            // Close mobile menu
            if (hamburger) hamburger.classList.remove('hamburger-open');
            if (mobileMenu) mobileMenu.classList.add('hidden');
            // Smooth scroll
            var target = document.querySelector(href);
            if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});

function revealOnScroll() {
    var threshold = window.innerHeight - 60;
    document.querySelectorAll('.scroll-reveal, .scroll-reveal-left, .scroll-reveal-right').forEach(function (el) {
        var top = el.getBoundingClientRect().top;
        if (top < threshold) {
            el.classList.add('visible');
        }
    });
}

var statsAnimated = false;

function animateStats() {
    if (statsAnimated) return;
    var about = document.getElementById('about');
    if (!about) return;
    if (about.getBoundingClientRect().top > window.innerHeight * 0.85) return;

    statsAnimated = true;

    document.querySelectorAll('.stat-card').forEach(function (card) {
        var numEl  = card.querySelector('.stat-number');
        var target = parseInt(card.getAttribute('data-target') || '0', 10);
        var suffix = card.getAttribute('data-suffix') || '+';
        if (!numEl || !target) return;

        var steps    = 60;
        var duration = 1800;
        var inc      = target / steps;
        var current  = 0;

        var iv = setInterval(function () {
            current += inc;
            if (current >= target) {
                numEl.textContent = target.toLocaleString() + suffix;
                clearInterval(iv);
            } else {
                numEl.textContent = Math.floor(current).toLocaleString();
            }
        }, duration / steps);
    });
}

document.querySelectorAll('.stat-card').forEach(function (card) {
    card.style.cursor = 'pointer';
    card.addEventListener('click', function () {
        var numEl   = card.querySelector('.stat-number');
        var labelEl = card.querySelector('.stat-label');
        if (numEl && labelEl) {
            showModal('<h2>' + numEl.textContent + '</h2><p>' + labelEl.textContent + '</p>');
        }
    });
});

var serviceInfo = {
    '1': {
        title: 'Musical Gear',
        desc:  'We offer a wide range of quality musical instruments including guitars, keyboards, drums, and professional sound equipment to elevate your worship experience.'
    },
    '2': {
        title: 'Workshops & Lessons',
        desc:  'Our experienced musicians provide personalized lessons for all skill levels — from complete beginners to advanced players looking to deepen their craft and calling.'
    },
    '3': {
        title: 'Worship Training',
        desc:  'Develop your calling as a worship leader through vocal coaching, stage presence training, spiritual mentorship, and our comprehensive worship program.'
    }
};

document.querySelectorAll('.service-card').forEach(function (card) {
    card.addEventListener('click', function () {
        var s = serviceInfo[card.getAttribute('data-service')];
        if (s) showModal('<h2>' + s.title + '</h2><p>' + s.desc + '</p>');
    });
});

var contactForm = document.getElementById('contactForm');

if (contactForm) {
    contactForm.addEventListener('submit', async function (e) {
        e.preventDefault();

        var name    = document.getElementById('name').value.trim();
        var email   = document.getElementById('email').value.trim();
        var subject = document.getElementById('subject').value.trim();
        var message = document.getElementById('message').value.trim();

        if (!name || !email || !subject || !message) {
            showNotice('⚠️ Please fill in all fields!', 'error');
            return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            showNotice('⚠️ Please enter a valid email address!', 'error');
            return;
        }

        var submitBtn = contactForm.querySelector('button[type="submit"]');
        submitBtn.textContent = '⏳ Sending...';
        submitBtn.disabled = true;

        var formData = new FormData();
        formData.append('name',    name);
        formData.append('email',   email);
        formData.append('subject', subject);
        formData.append('message', message);

        try {
            var response = await fetch('mail.php', { method: 'POST', body: formData });
            var data     = await response.json();
            if (data.success) {
                showSuccessToast(name);
                contactForm.reset();
            } else {
                showNotice('❌ Something went wrong. Please try again.', 'error');
            }
        } catch (err) {
           showNotice('❌ Could not connect to server. Make sure XAMPP is running.', 'error');
        } finally {
            submitBtn.textContent = 'Send Message ✉️';
            submitBtn.disabled = false;
        }
    });
}

function showSuccessToast(name) {
    var old = document.getElementById('successToast');
    if (old) old.remove();

    var toast = document.createElement('div');
    toast.id  = 'successToast';
    toast.style.cssText = [
        'position:fixed',
        'top:50%',
        'left:50%',
        'transform:translate(-50%,-50%) scale(0.9)',
        'background:#1e1b4b',
        'border:1px solid #7c3aed',
        'color:#f0e8d4',
        'padding:36px 50px',
        'font-family:Georgia,serif',
        'font-size:16px',
        'font-style:italic',
        'z-index:10000',
        'text-align:center',
        'max-width:90vw',
        'border-radius:16px',
        'opacity:0',
        'transition:opacity 0.35s ease,transform 0.35s ease',
        'box-shadow:0 20px 60px rgba(0,0,0,0.6)'
    ].join(';');

    toast.innerHTML = [
        '<div style="font-family:sans-serif;font-size:11px;letter-spacing:0.3em;color:#a78bfa;margin-bottom:12px;font-style:normal">MESSAGE SENT</div>',
        '<p>Thank you, <strong style="color:#a78bfa;font-style:normal">' + name + '</strong>!</p>',
        '<p style="margin-top:8px;font-size:14px;color:#c4b5fd">We\'ll get back to you soon. ✦</p>'
    ].join('');

    document.body.appendChild(toast);

    requestAnimationFrame(function () {
        toast.style.opacity   = '1';
        toast.style.transform = 'translate(-50%,-50%) scale(1)';
    });

    setTimeout(function () {
        toast.style.opacity   = '0';
        toast.style.transform = 'translate(-50%,-50%) scale(0.9)';
        setTimeout(function () { if (toast.parentNode) toast.remove(); }, 350);
    }, 4000);
}

var overlay      = document.getElementById('modalOverlay');
var modalCloseBtn = document.getElementById('modalClose');
var modalContent = document.getElementById('modalContent');

function showModal(html) {
    if (!overlay || !modalContent) return;
    modalContent.innerHTML = html;
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
}
function closeModal() {
    if (!overlay) return;
    overlay.classList.remove('open');
    document.body.style.overflow = '';
}

window.showModal = showModal;

if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeModal);
if (overlay) overlay.addEventListener('click', function (e) { if (e.target === overlay) closeModal(); });
document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); });

function showAbout() {
    showModal([
        '<h2>About Verdant Musical</h2>',
        '<p>Verdant Musical was born from a simple belief: every voice and every instrument can become a vessel for praise.</p>',
        '<p>We are a faith-driven community dedicated to equipping worshipers with the tools, training, and fellowship they need to glorify God through music.</p>',
        '<p>Founded over a decade ago, we have served <strong style="color:#7c3aed">50+ churches</strong> and guided <strong style="color:#7c3aed">500+ community members</strong> on their musical and spiritual journeys.</p>'
    ].join(''));
}
window.showAbout = showAbout;

document.querySelectorAll('button, .btn-primary').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
        var rect = btn.getBoundingClientRect();
        var size = Math.max(rect.width, rect.height);
        var r    = document.createElement('span');
        r.style.cssText = [
            'position:absolute',
            'border-radius:50%',
            'background:rgba(255,255,255,0.28)',
            'pointer-events:none',
            'transform:scale(0)',
            'animation:ripple 0.55s linear',
            'width:' + size + 'px',
            'height:' + size + 'px',
            'left:' + (e.clientX - rect.left - size / 2) + 'px',
            'top:' + (e.clientY - rect.top  - size / 2) + 'px'
        ].join(';');
        btn.style.position = 'relative';
        btn.style.overflow = 'hidden';
        btn.appendChild(r);
        setTimeout(function () { if (r.parentNode) r.remove(); }, 600);
    });
});

var sections = document.querySelectorAll('section[id]');
var navLinks = document.querySelectorAll('.nav-link');

function highlightNav() {
    var mid = window.innerHeight * 0.45;
    sections.forEach(function (sec) {
        var rect = sec.getBoundingClientRect();
        if (rect.top <= mid && rect.bottom >= mid) {
            var id = '#' + sec.getAttribute('id');
            navLinks.forEach(function (link) {
                var isActive = link.getAttribute('href') === id;
                link.classList.toggle('active', isActive);
            });
        }
    });
}

function scrollToSection(id) {
    var el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function showNotice(msg, type) {
    var old = document.getElementById('noticeBox');
    if (old) old.remove();

    var box = document.createElement('div');
    box.id  = 'noticeBox';

    var bg     = type === 'error' ? '#fef2f2' : '#f0fdf4';
    var border = type === 'error' ? '#fca5a5' : '#86efac';
    var color  = type === 'error' ? '#991b1b' : '#166534';

    box.style.cssText = [
        'position:fixed',
        'top:80px',
        'left:50%',
        'transform:translateX(-50%) translateY(-10px)',
        'background:' + bg,
        'border:1.5px solid ' + border,
        'color:' + color,
        'padding:14px 28px',
        'border-radius:12px',
        'font-family:DM Sans,sans-serif',
        'font-size:15px',
        'font-weight:500',
        'z-index:99999',
        'opacity:0',
        'transition:opacity 0.3s ease, transform 0.3s ease',
        'box-shadow:0 8px 24px rgba(0,0,0,0.1)',
        'white-space:nowrap'
    ].join(';');

    box.textContent = msg;
    document.body.appendChild(box);

    requestAnimationFrame(function () {
        box.style.opacity   = '1';
        box.style.transform = 'translateX(-50%) translateY(0)';
    });

    setTimeout(function () {
        box.style.opacity   = '0';
        box.style.transform = 'translateX(-50%) translateY(-10px)';
        setTimeout(function () { if (box.parentNode) box.remove(); }, 300);
    }, 3500);
}
window.scrollToSection = scrollToSection;
