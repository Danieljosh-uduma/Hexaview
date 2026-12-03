(function () {
// Page content for the app pages, rendered from the localStorage db.
// Load order: db.js, shell.js, pages.js.

const DB = window.HexaviewDB;
const { el, icon, formatDate, currentUser, hexAvatar, filmTile, openSheet, emptyState } = window.HexaviewUI;
const $ = (id) => document.getElementById(id);

const renderers = {
    home() {
        const featured = DB.getFilms('featured')[0];
        if (featured && $('featured')) {
            $('featured').replaceChildren(
                el('img', { src: DB.url(featured.poster), alt: `${featured.title} still` }),
                el('div', {},
                    el('span', { class: 'badge', text: 'New' }),
                    el('h2', { text: featured.title }),
                    el('p', { class: 'meta muted' }, el('span', { text: featured.genres.join(', ') }), el('span', {}, icon('fa-solid fa-star'), ` ${featured.rating.toFixed(1)}`)),
                    el('p', { text: featured.synopsis }),
                    el('div', { class: 'actions' },
                        el('a', { class: 'btn btn-gold', href: './watch_party.html', onclick: () => DB.openFilm(featured.id) },
                            icon('fa-solid fa-play'), 'Watch now'),
                        el('button', { type: 'button', class: 'btn btn-outline', onclick: () => openSheet(featured.id) }, 'More info'),
                    ),
                ),
            );
        }

        $('continue')?.replaceChildren(...DB.getContinueWatching().map(({ film, progress }) =>
            el('li', { class: 'list-row' },
                el('img', { src: DB.url(film.poster), alt: '' }),
                el('div', {},
                    el('h3', { text: film.title }),
                    el('p', { text: [...film.genres, film.year].filter(Boolean).join(', ') }),
                    el('div', { class: 'progress', role: 'progressbar', 'aria-label': `${film.title} watched`, 'aria-valuenow': Math.round(progress * 100), 'aria-valuemin': 0, 'aria-valuemax': 100 },
                        el('span', { style: `width:${progress * 100}%` })),
                ),
                el('a', { class: 'btn btn-quiet', href: './watch_party.html', onclick: () => DB.openFilm(film.id) },
                    icon('fa-solid fa-play'), el('span', { class: 'label', text: 'Resume' }), el('span', { class: 'visually-hidden', text: ` ${film.title}` })),
            )));

        $('friends')?.replaceChildren(...DB.getFriends().map((f) =>
            el('li', { class: 'friend' },
                hexAvatar({ image: f.avatar, size: '3rem' }),
                el('p', {}, el('strong', { text: f.name }), `Watching ${f.watching}`),
            )));

        $('trending')?.replaceChildren(...DB.getFilms('trending').map((f) => filmTile(f)));
        $('coming')?.replaceChildren(...DB.getFilms('coming').map((f) => filmTile(f)));
    },

    genres() {
        const params = new URLSearchParams(location.search);
        const query = (params.get('q') || '').trim();
        const genres = DB.getGenres();
        let current = query ? null : (genres.find((g) => g.name === params.get('genre')) || genres[0]).name;

        const picker = $('genre-picker');
        const title = $('results-title');
        const results = $('results');

        function show() {
            let films;
            if (current) {
                films = DB.getFilmsByGenre(current);
                title.textContent = current;
            } else {
                const q = query.toLowerCase();
                films = DB.getFilms().filter((f) => !f.wide &&
                    (f.title.toLowerCase().includes(q) || f.genres.some((g) => g.toLowerCase().includes(q))));
                title.textContent = `Results for “${query}”`;
            }
            $('results-count').textContent = `${films.length} ${films.length === 1 ? 'film' : 'films'}`;
            results.replaceChildren(...films.map((f) => filmTile(f)));
            if (!films.length) {
                results.append(emptyState({
                    glyph: 'fa-solid fa-film',
                    title: current ? `No ${current.toLowerCase()} films yet` : 'No films match that search',
                    text: current ? 'New films are added every week. Try another genre for now.' : 'Check the spelling, or pick a genre above to browse.',
                }));
            }
            picker.querySelectorAll('.genre-pick').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.genre === current)));
        }

        picker.replaceChildren(...genres.map((g) =>
            el('button', {
                type: 'button',
                class: 'genre-pick',
                'data-genre': g.name,
                onclick: () => {
                    current = g.name;
                    history.replaceState(null, '', `?genre=${encodeURIComponent(g.name)}`);
                    const search = $('site-search');
                    if (search) search.value = '';
                    show();
                },
            }, el('img', { src: DB.url(g.image), alt: '' }), el('span', { text: g.name }))));
        show();
    },

    favorites() {
        const grid = $('favorites');
        const render = () => {
            const films = DB.getLiked();
            $('fav-count').textContent = films.length ? `${films.length} saved ${films.length === 1 ? 'film' : 'films'}` : '';
            grid.replaceChildren(...films.map((f) => filmTile(f, { onLikeChange: render })));
            if (!films.length) {
                grid.replaceChildren(emptyState({
                    glyph: 'fa-regular fa-heart',
                    title: 'No favorites yet',
                    text: 'Tap the heart on any film to save it here.',
                    action: el('a', { class: 'btn btn-gold', href: './home.html', text: 'Find something to watch' }),
                }));
            }
        };
        document.addEventListener('hexaview:likes', render);
        render();
    },

    history() {
        const list = $('history');
        const clear = $('clear-history');
        const render = () => {
            const items = DB.getHistory();
            clear.hidden = !items.length;
            list.replaceChildren(...items.map(({ film, at }) =>
                el('li', { class: 'list-row' },
                    el('img', { src: DB.url(film.poster), alt: '' }),
                    el('div', {},
                        el('h3', { text: film.title }),
                        el('p', { text: film.genres.join(', ') }),
                        el('p', { text: `Watched ${formatDate(at)}` }),
                    ),
                    el('button', { type: 'button', class: 'btn btn-quiet', onclick: () => openSheet(film.id) },
                        icon('fa-solid fa-circle-info'), el('span', { class: 'label', text: 'Details' }), el('span', { class: 'visually-hidden', text: ` for ${film.title}` })),
                )));
            if (!items.length) {
                list.replaceChildren(emptyState({
                    glyph: 'fa-solid fa-clock-rotate-left',
                    title: 'Nothing watched yet',
                    text: 'Films you open will appear here, newest first.',
                    action: el('a', { class: 'btn btn-gold', href: './home.html', text: 'Browse films' }),
                }));
            }
        };
        clear.addEventListener('click', () => {
            DB.clearHistory();
            render();
            $('status').textContent = 'History cleared.';
        });
        render();
    },

    downloads() {
        const list = $('downloads');
        const render = () => {
            const items = DB.getDownloads();
            $('dl-count').textContent = items.length
                ? `${items.length} ${items.length === 1 ? 'film' : 'films'} saved on this device`
                : '';
            list.replaceChildren(...items.map(({ film, savedAt }) =>
                el('li', { class: 'list-row' },
                    el('img', { src: DB.url(film.poster), alt: '' }),
                    el('div', {},
                        el('h3', { text: film.title }),
                        el('p', { text: film.genres.join(', ') }),
                        el('p', { text: `Downloaded ${formatDate(savedAt)}` }),
                    ),
                    el('button', {
                        type: 'button',
                        class: 'btn btn-quiet',
                        onclick: () => {
                            DB.removeDownload(film.id);
                            render();
                            $('status').textContent = `${film.title} removed from downloads.`;
                        },
                    }, icon('fa-solid fa-trash-can'), el('span', { class: 'label', text: 'Remove' }), el('span', { class: 'visually-hidden', text: ` ${film.title}` })),
                )));
            if (!items.length) {
                list.replaceChildren(emptyState({
                    glyph: 'fa-solid fa-download',
                    title: 'No downloads',
                    text: 'Download films to watch them without a connection.',
                    action: el('a', { class: 'btn btn-gold', href: './home.html', text: 'Browse films' }),
                }));
            }
        };
        render();
    },

    party() {
        const party = DB.getParty();
        $('party-video').src = DB.url(party.video);
        $('party-title').textContent = party.title;

        $('guests').replaceChildren(
            ...party.guests.map((g) => hexAvatar({ image: g.avatar })),
            el('span', { text: `${party.guests.length + party.cameras.length + 1} watching` }),
        );
        $('cameras').replaceChildren(...party.cameras.map((c) =>
            el('figure', { class: 'camera' },
                el('img', { src: DB.url(c.image), alt: `${c.name}’s camera` }),
                el('figcaption', { text: c.name }))));

        const log = $('chat-log');
        const render = () => {
            log.replaceChildren(...DB.getChat().map((m) => el('li', {}, el('strong', { text: m.from }), m.text)));
            log.scrollTop = log.scrollHeight;
        };
        $('chat-form').addEventListener('submit', (e) => {
            e.preventDefault();
            const input = $('chat-input');
            const text = input.value.trim();
            if (!text) return;
            const user = currentUser();
            DB.addChat(user ? user.userName : 'You', text);
            input.value = '';
            render();
        });
        $('invite').addEventListener('click', async () => {
            try {
                await navigator.clipboard.writeText(location.href);
                $('status').textContent = 'Invite link copied.';
            } catch {
                $('status').textContent = `Share this link: ${location.href}`;
            }
        });
        render();
    },

    settings() {
        const user = currentUser();
        $('account').replaceChildren(user
            ? el('div', { class: 'setting' },
                el('div', {}, el('strong', { text: user.userName }), el('p', { text: user.email })),
                el('a', { class: 'btn btn-outline', href: './subscription.html', text: user.paid ? 'Change plan' : 'Choose a plan' }))
            : el('div', { class: 'setting' },
                el('p', { text: 'You’re not logged in.' }),
                el('a', { class: 'btn btn-gold', href: './login.html', text: 'Log in' })));

        const s = DB.getSettings();
        $('data-saver').checked = s.dataSaver;
        $('autoplay').checked = s.autoplay;
        $('language-now').textContent = s.language;

        const status = $('status');
        for (const [id, key, label] of [['data-saver', 'dataSaver', 'Data saver'], ['autoplay', 'autoplay', 'Autoplay']]) {
            $(id).addEventListener('change', (e) => {
                DB.saveSettings({ [key]: e.target.checked });
                status.textContent = `${label} turned ${e.target.checked ? 'on' : 'off'}.`;
            });
        }

        $('reset-data').addEventListener('click', () => {
            if (!confirm('Reset favorites, history, downloads and chat on this device?')) return;
            DB.resetDB();
            status.textContent = 'Saved data reset.';
            $('data-saver').checked = DB.getSettings().dataSaver;
            $('autoplay').checked = DB.getSettings().autoplay;
            $('language-now').textContent = DB.getSettings().language;
        });
        $('log-out').addEventListener('click', window.HexaviewUI.logOut);
    },

    language() {
        const current = DB.getSettings().language;
        const form = $('languages');
        form.querySelectorAll('input[name="language"]').forEach((input) => {
            input.checked = input.value === current;
            input.addEventListener('change', () => {
                DB.saveSettings({ language: input.value });
                $('status').textContent = `Language set to ${input.value}.`;
            });
        });
    },
};

renderers[document.body.dataset.page]?.();
})();
