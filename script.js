const contactForm = document.querySelector('#contact-form');
const statusText = document.querySelector('#form-status');
const messageCount = document.querySelector('#message-count');
const address = 'abdallahnoureldin10@gmail.com';
const draftFields = ['name', 'email', 'topic', 'message'];

const errorMessages = {
    name: 'Please write your name.',
    email: 'Please write a valid email address.',
    message: 'Please write your message.'
};

function checkField(field) {
    const valid = field.value.trim() !== '' && field.validity.valid;
    field.setAttribute('aria-invalid', String(!valid));
    document.querySelector('#' + field.name + '-error').textContent = valid ? '' : errorMessages[field.name];
    return valid;
}

function checkForm() {
    const invalid = Object.keys(errorMessages)
        .map(function (name) {
            return contactForm.elements[name];
        })
        .filter(function (field) {
            return !checkField(field);
        });

    if (invalid.length) {
        statusText.textContent = '';
        invalid[0].focus();
    }

    return invalid.length === 0;
}

function readMessage() {
    const { name, email, topic, message } = contactForm.elements;

    return {
        subject: topic.value + ' request from ' + name.value.trim(),
        body: message.value.trim() + '\n\n' + name.value.trim() + '\n' + email.value.trim()
    };
}

function updateCount() {
    const message = contactForm.elements.message;
    messageCount.textContent = message.value.length + ' / ' + message.maxLength;
}

function saveDraft() {
    const draft = {};

    draftFields.forEach(function (name) {
        draft[name] = contactForm.elements[name].value;
    });

    try {
        localStorage.setItem('portfolio-draft', JSON.stringify(draft));
    } catch (error) {
        console.error(error);
    }
}

function loadDraft() {
    try {
        const draft = JSON.parse(localStorage.getItem('portfolio-draft'));

        if (!draft) return;

        draftFields.forEach(function (name) {
            if (draft[name]) contactForm.elements[name].value = draft[name];
        });
    } catch (error) {
        console.error(error);
    }
}

async function copyText(text) {
    try {
        await navigator.clipboard.writeText(text);
        return true;
    } catch (error) {
        console.error(error);
        return false;
    }
}

contactForm.addEventListener('submit', function (event) {
    event.preventDefault();
    if (!checkForm()) return;

    const { subject, body } = readMessage();
    window.location.href = 'mailto:' + address + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    statusText.textContent = 'Press send in your email app. Nothing opened? Use Gmail or copy the message.';
});

document.querySelector('#send-gmail').addEventListener('click', function () {
    if (!checkForm()) return;

    const { subject, body } = readMessage();
    const query = new URLSearchParams({ view: 'cm', fs: '1', to: address, su: subject, body: body });
    window.open('https://mail.google.com/mail/?' + query, '_blank', 'noopener');
    statusText.textContent = 'Press send in the Gmail tab.';
});

document.querySelector('#copy-message').addEventListener('click', async function () {
    if (!checkForm()) return;

    const { subject, body } = readMessage();
    const copied = await copyText(subject + '\n\n' + body);
    statusText.textContent = copied ? 'Message copied. Send it to ' + address : 'Could not copy. Write to ' + address;
});

const copyEmailButton = document.querySelector('#copy-email');
let copyTimer;

copyEmailButton.addEventListener('click', async function () {
    const copied = await copyText(address);
    copyEmailButton.textContent = copied ? 'Copied' : 'Copy failed';
    clearTimeout(copyTimer);

    copyTimer = setTimeout(function () {
        copyEmailButton.textContent = 'Copy email';
    }, 2000);
});

contactForm.addEventListener('input', function (event) {
    if (event.target.getAttribute('aria-invalid') === 'true') checkField(event.target);
    statusText.textContent = '';
    updateCount();
    saveDraft();
});

loadDraft();
updateCount();

const themeButton = document.querySelector('#theme-button');

themeButton.addEventListener('click', function () {
    document.body.classList.toggle('dark');

    if (document.body.classList.contains('dark')) {
        themeButton.textContent = 'Light mode';
    } else {
        themeButton.textContent = 'Dark mode';
    }
});

function createSlider(suffix, images, name) {
    const slide = document.querySelector('#slide' + suffix);
    const counter = document.querySelector('#counter' + suffix);
    let current = 0;

    function show(step) {
        current = (current + step + images.length) % images.length;
        slide.src = images[current];
        slide.alt = name + ' screenshot ' + (current + 1);
        counter.textContent = (current + 1) + ' / ' + images.length;
    }

    document.querySelector('#next' + suffix).addEventListener('click', function () {
        show(1);
    });

    document.querySelector('#prev' + suffix).addEventListener('click', function () {
        show(-1);
    });
}

createSlider('', [
    'Mozaker/Mozaker.png',
    'Mozaker/Mozaker1.png',
    'Mozaker/Mozaker2.png',
    'Mozaker/Mozaker3.png',
    'Mozaker/Mozaker4.png'
], 'Mozaker');

createSlider('2', [
    'WoodStore/woodstore1.png',
    'WoodStore/woodstore2.png',
    'WoodStore/woodstore3.png'
], 'Wood store');

createSlider('3', [
    'Barbershop/barbershop1.png',
    'Barbershop/barbershop2.png',
    'Barbershop/barbershop3.png',
    'Barbershop/barbershop4.png',
    'Barbershop/barbershop5.png'
], 'Barbershop');

const toggle = document.querySelector('#theme-button');
const box = document.createElement('div');
const canvas = document.createElement('canvas');
const pen = canvas.getContext('2d');

box.className = 'theme-switch';
toggle.before(box);
box.append(toggle, canvas);
canvas.width = 96;
canvas.height = 96;
pen.scale(4, 4);

const sun = [];
const moon = [];

for (let x = 9; x <= 15; x += 1.5) {
    for (let y = 9; y <= 15; y += 1.5) {
        sun.push([x, y]);
    }
}

for (let i = 0; i < 8; i++) {
    const angle = i * Math.PI / 4;
    for (let r = 7; r <= 10; r += 1.5) {
        sun.push([12 + Math.cos(angle) * r, 12 + Math.sin(angle) * r]);
    }
}

for (let x = 3; x <= 21; x += 1.3) {
    for (let y = 3; y <= 21; y += 1.3) {
        if (Math.hypot(x - 11, y - 13) <= 8 && Math.hypot(x - 16, y - 9) > 6.5) {
            moon.push([x, y]);
        }
    }
}

moon.push([19, 3], [19, 4.5], [19, 6], [17.5, 4.5], [20.5, 4.5]);

const total = Math.max(sun.length, moon.length);

function draw(from, to, progress) {
    const spread = Math.sin(progress * Math.PI) * 4;
    pen.clearRect(0, 0, 24, 24);
    pen.fillStyle = document.body.classList.contains('dark') ? '#f2f0e8' : '#4a4a46';

    for (let i = 0; i < total; i++) {
        const a = from[i % from.length];
        const b = to[i % to.length];
        const x = a[0] + (b[0] - a[0]) * progress + Math.sin(i * 7) * spread;
        const y = a[1] + (b[1] - a[1]) * progress + Math.cos(i * 5) * spread;
        pen.fillRect(x - 0.6, y - 0.6, 1.2, 1.2);
    }
}

function morph() {
    const dark = document.body.classList.contains('dark');
    const start = performance.now();

    function step(now) {
        const progress = Math.max(0, Math.min((now - start) / 500, 1));
        draw(dark ? sun : moon, dark ? moon : sun, progress);
        if (progress < 1) requestAnimationFrame(step);
    }

    requestAnimationFrame(step);
}

toggle.addEventListener('click', morph);
toggle.addEventListener('click', function () {
    try {
        localStorage.setItem('portfolio-theme', document.body.classList.contains('dark') ? 'dark' : 'light');
    } catch (error) {
        console.error(error);
    }
});

try {
    if (localStorage.getItem('portfolio-theme') === 'dark') {
        document.body.classList.add('dark');
        toggle.textContent = 'Light mode';
    }
} catch (error) {
    console.error(error);
}

const start = document.body.classList.contains('dark') ? moon : sun;
draw(start, start, 1);

if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const hero = document.querySelector('#about');
    const sliders = document.querySelectorAll('#projects .slider');
    const texts = document.querySelectorAll('#projects h3 + p, .contact-intro p');
    const titles = document.querySelectorAll('#projects h2, #projects h3, .contact-intro h2, #contact-form, footer h2, .footer-contact');

    texts.forEach(function (text) {
        const words = text.textContent.trim().split(/\s+/);
        text.textContent = '';

        words.forEach(function (word) {
            const span = document.createElement('span');
            span.className = 'word';
            span.textContent = word;
            text.append(span, ' ');
        });
    });

    const watcher = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            entry.target.classList.toggle('seen', entry.isIntersecting);
        });
    });

    titles.forEach(function (title) {
        title.classList.add('rise');
        watcher.observe(title);
    });

    function update() {
        const screen = window.innerHeight;
        const moved = Math.min(window.scrollY, hero.offsetHeight);
        const wide = window.innerWidth > 800;

        hero.style.transform = 'translateY(' + moved * 0.45 + 'px)';
        hero.style.opacity = 1 - moved / hero.offsetHeight;

        sliders.forEach(function (slider) {
            const box = slider.parentElement.getBoundingClientRect();
            const offset = (box.top + box.height / 2 - screen / 2) * 0.12;
            slider.style.transform = wide ? 'translateY(' + offset + 'px)' : '';
        });

        texts.forEach(function (text) {
            const top = text.getBoundingClientRect().top;
            const end = window.scrollY + screen >= document.documentElement.scrollHeight - 4;
            const progress = end ? 1 : (screen * 0.9 - top) / (screen * 0.4);
            const words = text.querySelectorAll('.word');

            words.forEach(function (word, index) {
                word.classList.toggle('lit', index < progress * words.length);
            });
        });
    }

    let waiting = false;

    function request() {
        if (waiting) return;
        waiting = true;

        requestAnimationFrame(function () {
            update();
            waiting = false;
        });
    }

    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    update();
}

const loginBox = document.querySelector('#login');
const loginStatus = document.querySelector('#login-status');
const signupForm = document.querySelector('#signup-form');
const wallTrack = document.querySelector('#wall-track');
const wallImages = [
    'Mozaker/Mozaker.png',
    'WoodStore/woodstore1.png',
    'Mozaker/Mozaker2.png',
    'WoodStore/woodstore2.png',
    'Mozaker/Mozaker3.png',
    'WoodStore/woodstore3.png',
    'Mozaker/Mozaker4.png',
    'Barbershop/barbershop1.png',
    'Barbershop/barbershop2.png'
];

for (let i = 0; i < 72; i++) {
    const tile = document.createElement('img');
    tile.src = wallImages[(i % 36) % wallImages.length];
    tile.alt = '';
    wallTrack.append(tile);
}

function hasAccount() {
    try {
        return localStorage.getItem('portfolio-user') !== null;
    } catch (error) {
        return false;
    }
}

let registered = hasAccount();

if (!registered) {
    loginBox.showModal();
}

loginBox.addEventListener('cancel', function (event) {
    event.preventDefault();
});

loginBox.addEventListener('close', function () {
    if (!registered) loginBox.showModal();
});

const SUPABASE_URL = 'https://utceoqptkwrhapmqswwb.supabase.co';
const SUPABASE_KEY = 'sb_publishable_87fIhOoQQXWaiWy5uVBcPw_OzvstIdv';

let db = null;
if (SUPABASE_URL && SUPABASE_KEY && window.supabase) {
    db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
}

async function saveToSupabase(username, email, password) {
    const user = { email: email, password: password };
    let { data, error } = await db.auth.signUp(user);
    let emailExists = false;

    if (error && error.code === 'user_already_exists') {
        emailExists = true;
        ({ data, error } = await db.auth.signInWithPassword(user));
    }

    if (error && error.status === 429) return 'Too many attempts. Try again in a few minutes.';
    if (emailExists && error) return 'This email already exists. Check your password.';
    if (error) return error.message;
    if (!data.session) return 'Check your email to confirm your account, or continue without one.';

    const saved = await db.from('logins').insert({ username: username });
    if (saved.error) console.error(saved.error);
    return '';
}

document.querySelector('#skip-login').addEventListener('click', function () {
    try {
        localStorage.setItem('portfolio-user', 'guest');
    } catch (error) {
        console.error(error);
    }

    registered = true;
    loginBox.close();
});

signupForm.addEventListener('submit', async function (event) {
    event.preventDefault();

    const button = signupForm.querySelector('button');
    const { username, email, password } = signupForm.elements;
    const name = username.value.trim();

    if (name.length < 3 || name.length > 30) {
        loginStatus.textContent = 'Username must be 3-30 characters.';
        return;
    }

    if (db) {
        button.disabled = true;
        loginStatus.textContent = 'Please wait...';
        const problem = await saveToSupabase(name, email.value, password.value);
        button.disabled = false;

        if (problem) {
            loginStatus.textContent = problem;
            return;
        }
    }

    try {
        localStorage.setItem('portfolio-user', name);
    } catch (error) {
        console.error(error);
    }

    registered = true;
    signupForm.reset();
    loginBox.close();
});

document.querySelectorAll('.ticker ul').forEach(function (list) {
    const items = Array.from(list.children);

    for (let copy = 1; copy < 6; copy++) {
        items.forEach(function (item) {
            const clone = item.cloneNode(true);
            clone.setAttribute('aria-hidden', 'true');
            list.append(clone);
        });
    }
});
