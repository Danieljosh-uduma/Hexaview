(function () {
// App shell for pages in templates/: side rail, mobile tab bar, top-bar tools,
// film sheet, and log out. Each page sets <body data-page="..."> and has a
// <header class="topbar"> with its own h1; this script fills in the rest.
// Needs db.js loaded first.

const DB = window.HexaviewDB;
const page = document.body.dataset.page;

/* ---------- tiny DOM helper ---------- */

function el(tag, attrs = {}, ...children) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
        if (v === false || v == null) continue;
        if (k === 'class') node.className = v;
        else if (k === 'text') node.textContent = v;
        else if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
        else node.setAttribute(k, v === true ? '' : v);
    }
    node.append(...children.flat().filter((c) => c != null && c !== false));
    return node;
}

const icon = (name) => el('i', { class: name, 'aria-hidden': 'true' });

const compact = (n) => (n >= 1000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k` : String(n));

const formatDate = (iso) =>
    new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });

/* ---------- signed-in user (accounts live in localStorage, see utils.js) ---------- */

function currentUser() {
    for (let i = 0; i < localStorage.length; i++) {
        let value;
        try {
            value = JSON.parse(localStorage.getItem(localStorage.key(i)));
        } catch {
            continue;
        }
        if (value && value.userName && value.login === true) return value;
    }
    return null;
}

function logOut() {
    const user = currentUser();
    if (user) {
        user.login = false;
        localStorage.setItem(user.userName, JSON.stringify(user));
    }
    location.href = './login.html';
}

function hexAvatar({ image, initial, size }) {
    return el('span', { class: 'hex-avatar', style: size ? `--size:${size}` : null, 'aria-hidden': 'true' },
        image ? el('img', { src: DB.url(image), alt: '' }) : (initial || 'H'));
}

/* ---------- navigation ---------- */

const MAIN_NAV = [
    { id: 'home', label: 'Home', href: './home.html', icon: 'fa-solid fa-house' },
    { id: 'genres', label: 'Genres', href: './genres.html', icon: 'fa-solid fa-layer-group' },
    { id: 'favorites', label: 'Favorites', href: './favorite.html', icon: 'fa-solid fa-heart' },
    { id: 'history', label: 'History', href: './history.html', icon: 'fa-solid fa-clock-rotate-left' },
    { id: 'downloads', label: 'Downloads', href: './download.html', icon: 'fa-solid fa-download' },
    { id: 'party', label: 'Watch party', href: './watch_party.html', icon: 'fa-solid fa-user-group' },
    { id: 'uotm', label: 'User of the month', href: './userofthemonth.html', icon: 'fa-solid fa-award' },
];

const MORE_NAV = [
    { id: 'plans', label: 'Plans', href: './subscription.html', icon: 'fa-solid fa-crown' },
    { id: 'language', label: 'Language', href: './language.html', icon: 'fa-solid fa-language' },
    { id: 'settings', label: 'Settings', href: './settings.html', icon: 'fa-solid fa-gear' },
];

const TABS = ['home', 'genres', 'favorites', 'downloads', 'settings'];

const navLink = (item) =>
    el('a', { href: item.href, 'aria-current': item.id === page ? 'page' : null }, icon(item.icon), item.label);

function buildShell() {
    const main = document.querySelector('.app-main');
    if (!main) return;

    const brand = el('a', { class: 'brand', href: '../index.html' });
    brand.innerHTML = '<svg viewBox="0 0 24 28" aria-hidden="true"><polygon points="12,1 23,7.5 23,20.5 12,27 1,20.5 1,7.5"/><polygon class="brand-play" points="9.5,9 17,14 9.5,19"/></svg>Hexaview';

    const rail = el('aside', { class: 'rail' },
        brand,
        el('nav', { 'aria-label': 'Main' }, MAIN_NAV.map(navLink)),
        el('nav', { 'aria-label': 'Account' },
            MORE_NAV.map(navLink),
            el('button', { type: 'button', onclick: logOut }, icon('fa-solid fa-right-from-bracket'), 'Log out'),
        ),
    );

    const all = [...MAIN_NAV, ...MORE_NAV];
    const tabbar = el('nav', { class: 'tabbar', 'aria-label': 'Main' },
        TABS.map((id) => all.find((n) => n.id === id)).map(navLink));

    document.body.prepend(rail);
    document.body.append(tabbar);

    // top-bar tools: search + who's signed in
    const topbar = main.querySelector('.topbar');
    if (topbar && !topbar.querySelector('.topbar-tools')) {
        const user = currentUser();
        const params = new URLSearchParams(location.search);
        topbar.append(el('div', { class: 'topbar-tools' },
            el('form', { class: 'search', role: 'search', action: './genres.html' },
                el('label', { class: 'visually-hidden', for: 'site-search', text: 'Search films' }),
                icon('fa-solid fa-magnifying-glass'),
                el('input', { id: 'site-search', name: 'q', type: 'search', placeholder: 'Search films', value: params.get('q') || '' }),
            ),
            user
                ? el('a', { class: 'me', href: './profile.html', title: 'Switch profile' },
                    hexAvatar({ initial: user.userName.replace('@', '').charAt(0).toUpperCase(), size: '2.5rem' }),
                    el('span', { text: user.userName }))
                : el('a', { class: 'btn btn-outline', href: './login.html', text: 'Log in' }),
        ));
    }
}

/* ---------- film tiles + sheet ---------- */

function likeButton(film, onChange) {
    const liked = DB.isLiked(film.id);
    return el('button', {
        type: 'button',
        class: 'like',
        'aria-pressed': String(liked),
        'aria-label': `${liked ? 'Remove' : 'Add'} ${film.title} ${liked ? 'from' : 'to'} favorites`,
        onclick: (e) => {
            e.stopPropagation();
            DB.toggleLike(film.id);
            const fresh = likeButton(film, onChange);
            e.currentTarget.replaceWith(fresh);
            fresh.focus();
            onChange && onChange(film);
        },
    }, icon(liked ? 'fa-solid fa-heart' : 'fa-regular fa-heart'));
}

function filmTile(film, { onLikeChange } = {}) {
    return el('article', { class: 'tile' },
        el('button', { type: 'button', class: 'tile-open', onclick: () => openSheet(film.id) },
            el('img', { src: DB.url(film.poster), alt: '', loading: 'lazy' }),
            el('h3', { text: film.title }),
        ),
        el('div', { class: 'tile-meta' },
            el('span', { text: film.genres.join(', ') }),
            likeButton(film, onLikeChange),
        ),
    );
}

let sheet;
function openSheet(id) {
    const film = DB.getFilm(id);
    if (!film) return;
    if (!sheet) {
        sheet = el('dialog', { class: 'sheet', 'aria-labelledby': 'sheet-title' });
        sheet.addEventListener('click', (e) => { if (e.target === sheet) sheet.close(); });
        document.body.append(sheet);
    }

    const favButton = () => {
        const liked = DB.isLiked(film.id);
        return el('button', {
            type: 'button',
            class: 'btn btn-outline',
            'aria-pressed': String(liked),
            onclick: (e) => {
                DB.toggleLike(film.id);
                const next = favButton();
                e.currentTarget.replaceWith(next);
                next.focus();
                document.dispatchEvent(new CustomEvent('hexaview:likes'));
            },
        }, icon(liked ? 'fa-solid fa-heart' : 'fa-regular fa-heart'), liked ? 'In favorites' : 'Add to favorites');
    };

    sheet.replaceChildren(
        el('button', { type: 'button', class: 'sheet-close', 'aria-label': 'Close', onclick: () => sheet.close() }, icon('fa-solid fa-xmark')),
        el('div', { class: 'sheet-body' },
            el('img', { src: DB.url(film.poster), alt: `${film.title} poster` }),
            el('div', {},
                el('h2', { id: 'sheet-title', text: film.title }),
                el('p', { class: 'meta' },
                    el('span', { text: film.genres.join(', ') }),
                    film.year && el('span', { text: String(film.year) }),
                    el('span', {}, icon('fa-solid fa-star'), ` ${film.rating.toFixed(1)}`),
                    el('span', { text: `${compact(film.views)} views` })),
                film.synopsis && el('p', { class: 'synopsis', text: film.synopsis }),
                el('div', { class: 'actions' },
                    film.lists.includes('coming')
                        ? el('span', { class: 'badge', text: 'Coming soon' })
                        : el('a', {
                            class: 'btn btn-gold',
                            href: './watch_party.html',
                            onclick: () => DB.openFilm(film.id),
                        }, icon('fa-solid fa-play'), 'Watch now'),
                    favButton(),
                ),
            ),
        ),
    );
    sheet.showModal();
}

function emptyState({ glyph, title, text, action }) {
    return el('div', { class: 'empty' },
        el('span', { class: 'hex-avatar', 'aria-hidden': 'true' }, icon(glyph)),
        el('h2', { text: title }),
        el('p', { text }),
        action,
    );
}

buildShell();

window.HexaviewUI = { el, icon, compact, formatDate, currentUser, logOut, hexAvatar, filmTile, likeButton, openSheet, emptyState };
})();
