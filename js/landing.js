// Landing page: renders films, genres and FAQ from the localStorage db,
// and handles the shelf tabs, likes and mobile menu.
(function () {
const { url, getFilms, getGenres, getFaq, openFilm, isLiked, toggleLike } = window.HexaviewDB;

const el = (tag, attrs = {}, ...children) => {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
        if (k === 'class') node.className = v;
        else if (k === 'text') node.textContent = v;
        else node.setAttribute(k, v);
    }
    node.append(...children);
    return node;
};

const icon = (name) => el('i', { class: name, 'aria-hidden': 'true' });

const compact = (n) => (n >= 1000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k` : String(n));

/* ---------- film shelf ---------- */

const shelf = document.getElementById('shelf-row');
const tabs = [...document.querySelectorAll('.shelf-tabs [role="tab"]')];

function likeButton(film) {
    const liked = isLiked(film.id);
    const btn = el('button', {
        type: 'button',
        class: 'like',
        'aria-pressed': String(liked),
        'aria-label': `${liked ? 'Unlike' : 'Like'} ${film.title}, ${film.likes} likes`,
    }, icon(liked ? 'fa-solid fa-heart' : 'fa-regular fa-heart'), ` ${compact(film.likes)}`);

    btn.addEventListener('click', () => {
        const updated = toggleLike(film.id);
        if (updated) btn.replaceWith(likeButton(updated));
        // keep focus on the new button so keyboard users don't lose their place
        shelf.querySelector(`[data-id="${film.id}"] .like`)?.focus();
    });
    return btn;
}

function filmCard(film) {
    const link = el('a', { href: './templates/home.html' },
        el('img', { src: url(film.poster), alt: `${film.title} poster`, loading: 'lazy' }),
        el('h3', { text: film.title }),
    );
    link.addEventListener('click', () => openFilm(film.id));

    return el('li', { class: 'film', 'data-id': film.id },
        link,
        el('p', { class: 'film-genre', text: film.genres.join(', ') }),
        el('div', { class: 'film-stats' },
            el('span', {}, icon('fa-solid fa-star'), ` ${film.rating.toFixed(1)}`, el('span', { class: 'visually-hidden', text: ' rating' })),
            el('span', {}, icon('fa-solid fa-eye'), ` ${compact(film.views)}`, el('span', { class: 'visually-hidden', text: ' views' })),
            likeButton(film),
        ),
    );
}

function renderShelf(list) {
    const films = getFilms(list).slice(0, 4);
    shelf.replaceChildren(...films.map(filmCard));
    if (!films.length) {
        shelf.append(el('li', { class: 'shelf-empty', text: 'No films here yet. Try another list.' }));
    }
}

function selectTab(tab, focus = false) {
    tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
    });
    document.getElementById('shelf-panel')?.setAttribute('aria-labelledby', tab.id);
    renderShelf(tab.dataset.list);
    if (focus) tab.focus();
}

tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => selectTab(tab));
    tab.addEventListener('keydown', (e) => {
        const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (!step) return;
        e.preventDefault();
        selectTab(tabs[(i + step + tabs.length) % tabs.length], true);
    });
});

if (shelf && tabs.length) selectTab(tabs[0]);

/* ---------- genres honeycomb: rows of 2, 3, 2 ---------- */

const comb = document.getElementById('honeycomb');
if (comb) {
    const genres = getGenres();
    const rows = [genres.slice(0, 2), genres.slice(2, 5), genres.slice(5, 7)];
    comb.replaceChildren(...rows.filter((r) => r.length).map((row) =>
        el('li', { class: 'hex-row' }, ...row.map((g) =>
            el('a', { class: 'hex', href: './templates/genres.html' },
                el('span', { class: 'hex-face' },
                    el('img', { src: url(g.image), alt: '', loading: 'lazy' }),
                    el('span', { class: 'hex-label', text: g.name }),
                ),
            ),
        )),
    ));
}

/* ---------- FAQ ---------- */

const faq = document.getElementById('faq-list');
if (faq) {
    faq.replaceChildren(...getFaq().map(({ q, a }) =>
        el('details', {}, el('summary', { text: q }), el('p', { text: a })),
    ));
}

/* ---------- mobile menu ---------- */

const toggle = document.querySelector('.menu-toggle');
const header = document.querySelector('.site-header');

if (toggle && header) {
    toggle.addEventListener('click', () => {
        const open = toggle.getAttribute('aria-expanded') === 'true';
        toggle.setAttribute('aria-expanded', String(!open));
        header.classList.toggle('is-open', !open);
        toggle.querySelector('i').className = open ? 'fa-solid fa-bars' : 'fa-solid fa-xmark';
    });
}
})();
