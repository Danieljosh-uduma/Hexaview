(function () {
// Hexaview content store, kept in localStorage.
//
// Everything lives under one key, `hexaview_db`, so it never collides with
// user accounts (stored by utils.js under their `@username` keys).
// The first visit seeds it from SEED. Bump SEED.version to reseed after
// changing the defaults; the visitor's likes, history, chat and settings
// are carried over.
//
// Image paths are stored relative to the site root ("assets/...") and turned
// into real URLs with url(), so the same data works from index.html and
// from pages inside templates/.

const DB_KEY = 'hexaview_db';
const ROOT = new URL('../', document.currentScript.src).href;

const HOME = 'assets/images/home_page_img/';
const LANDING = 'assets/images/landing_page_img/';
const GENRE_PICS = 'css/genres%20pics/';
const PEOPLE = 'assets/images/watch_img/';

const SEED = {
    version: 2,
    films: [
        { id: 'the-dark-knight', title: 'The Dark Knight', genres: ['Action', 'Crime'], poster: HOME + 'poster%203%202.png', wide: true, rating: 4.9, views: 6100, likes: 4800, lists: ['featured'], synopsis: 'Batman has a new foe, the Joker, an accomplished criminal hell-bent on tearing Gotham City apart.' },
        { id: 'the-dry', title: 'The Dry', genres: ['Drama', 'Adventure'], poster: LANDING + 'dry.png', rating: 4.9, views: 2100, likes: 1500, lists: ['trending', 'popular'] },
        { id: 'the-johnsons', title: 'The Johnsons', genres: ['Comedy', 'Family'], poster: LANDING + 'johnsons.png', rating: 4.6, views: 1800, likes: 1200, lists: ['trending'] },
        { id: 'social-dilemma', title: 'The Social Dilemma', genres: ['Documentary', 'Drama'], poster: LANDING + 'social-dilemma.png', rating: 4.8, views: 3400, likes: 2600, lists: ['trending', 'popular'] },
        { id: 'halloween-2', title: 'Halloween II', genres: ['Horror', 'Thriller'], poster: LANDING + 'halloween2.png', rating: 4.5, views: 2900, likes: 1700, lists: ['trending'] },
        { id: 'avengers-endgame', title: 'Avengers: Endgame', genres: ['Action', 'Adventure'], poster: 'assets/images/sign_up/login.png', rating: 4.8, views: 7400, likes: 5900, lists: ['trending', 'popular'] },
        { id: 'interstellar', title: 'Interstellar', genres: ['Adventure', 'Fantasy'], poster: 'assets/images/sign_up/sign_up.png', rating: 4.9, views: 5600, likes: 4700, lists: ['popular'], synopsis: 'A journey through space in search of a new home, where love is the one thing that crosses time and space.' },
        { id: 'the-homesman', title: 'The Homesman', genres: ['Western', 'Drama'], poster: HOME + 'Poster%201%201.png', rating: 4.4, views: 1300, likes: 900, lists: ['popular'] },
        { id: 'fast-x', title: 'Fast X', genres: ['Action'], poster: HOME + 'Poster%202%202.png', rating: 4.7, views: 5200, likes: 3900, lists: ['popular', 'recent'] },
        { id: 'lost-city-of-z', title: 'The Lost City of Z', genres: ['Adventure', 'Drama'], poster: HOME + 'Poster%205%204.png', rating: 4.3, views: 1100, likes: 800, lists: ['coming'] },
        { id: 'visions', title: 'Visions', genres: ['Action', 'Thriller'], poster: HOME + 'poster%204%201.png', rating: 4.0, views: 0, likes: 300, lists: ['coming'] },
        { id: 'river-rain', title: 'River Rain', genres: ['Crime', 'Thriller'], poster: HOME + 'Poster%206%201.png', rating: 4.2, views: 0, likes: 450, lists: ['coming'] },
        { id: 'spider-in-the-web', title: 'Spider in the Web', genres: ['Thriller', 'Action'], year: 2023, poster: HOME + 'image1.png', rating: 4.2, views: 900, likes: 600, lists: ['recent'] },
        { id: 'manikarnika', title: 'Manikarnika', genres: ['Bollywood', 'Drama'], year: 2023, poster: HOME + 'image2.png', rating: 4.7, views: 2400, likes: 1900, lists: ['recent'] },
        { id: 'saints-and-strangers', title: 'Saints & Strangers', genres: ['Drama', 'History'], year: 2024, poster: HOME + 'image3.png', rating: 4.1, views: 700, likes: 450, lists: ['recent'] },
        { id: 'all-that-breathes', title: 'All That Breathes', genres: ['Documentary'], poster: 'assets/images/download/all_that_breathes.png', rating: 4.6, views: 800, likes: 640, lists: ['recent'], synopsis: 'As birds fall from New Delhi’s skies, two brothers race to save the black kites their city depends on.' },
    ],
    // The landing-page honeycomb uses the first seven (rows of 2, 3, 2).
    genres: [
        { name: 'Action', image: GENRE_PICS + 'action.jpeg' },
        { name: 'Bollywood', image: LANDING + 'bollyhood_genre.png' },
        { name: 'Comedy', image: GENRE_PICS + 'comedy.jpeg' },
        { name: 'Drama', image: LANDING + 'drama_genre.png' },
        { name: 'Documentary', image: LANDING + 'documentary_genre.png' },
        { name: 'Horror', image: GENRE_PICS + 'horror.jpeg' },
        { name: 'Animation', image: GENRE_PICS + 'animation.jpeg' },
        { name: 'Adventure', image: GENRE_PICS + 'adventure.jpeg' },
        { name: 'Crime', image: GENRE_PICS + 'crime.jpeg' },
        { name: 'Fantasy', image: GENRE_PICS + 'fatansy.jpeg' },
    ],
    faq: [
        { q: 'What can I watch on Hexaview?', a: 'Films across action, drama, comedy, Bollywood, horror, animation, documentaries and more.' },
        { q: 'How do I subscribe?', a: 'Sign up, then choose a monthly plan that suits you. You can change plans at any time.' },
        { q: 'Can I watch on more than one device?', a: 'Yes. Stream on smartphones, tablets, TVs and computers.' },
        { q: 'Is there a free trial?', a: 'Yes. New members get 7 days free, with a full refund if you cancel during the trial.' },
    ],
    continueWatching: [
        { id: 'spider-in-the-web', progress: 0.62 },
        { id: 'manikarnika', progress: 0.35 },
        { id: 'saints-and-strangers', progress: 0.8 },
    ],
    friends: [
        { name: 'Abiola', avatar: PEOPLE + 'Frame%2049.png', watching: 'Harry Potter' },
        { name: 'Chika', avatar: PEOPLE + 'Frame%2050.png', watching: 'Marry Me' },
        { name: 'Margaret', avatar: PEOPLE + 'Frame%2051.png', watching: 'River Rain' },
    ],
    downloads: [
        { id: 'all-that-breathes', savedAt: '2024-11-27T12:02' },
        { id: 'the-dry', savedAt: '2024-11-25T20:15' },
        { id: 'manikarnika', savedAt: '2024-11-20T09:40' },
    ],
    party: {
        title: 'Avengers: Endgame',
        video: 'assets/video/Captain%20America%20_Avengers%20Assemble_%20Scene%20-%20Portal%20Scene%20-%20Avengers%20_%20Endgame%20(2019)%20Scene.mp4',
        cameras: [
            { name: 'Amara', image: 'assets/images/watch1.png' },
            { name: 'Tobi', image: 'assets/images/watch2.png' },
        ],
        guests: [
            { name: 'Sophie James', avatar: 'assets/images/watch4.png' },
            { name: 'Kunle Bello', avatar: 'assets/images/watch3.png' },
        ],
    },
    // Per-visitor state. Survives a reseed.
    liked: [],
    history: [
        { id: 'the-dry', at: '2024-11-28T21:10' },
        { id: 'fast-x', at: '2024-11-26T19:45' },
    ],
    chat: [
        { from: 'Sophie James', text: 'This portal scene gets me every time.' },
        { from: 'Kunle Bello', text: 'Amazing.' },
    ],
    settings: { language: 'English', dataSaver: false, autoplay: true },
};

const KEEP = ['liked', 'history', 'chat', 'settings', 'downloads'];

function read() {
    try {
        return JSON.parse(localStorage.getItem(DB_KEY));
    } catch {
        return null;
    }
}

function write(db) {
    try {
        localStorage.setItem(DB_KEY, JSON.stringify(db));
    } catch {
        // storage full or disabled (private mode): keep working from memory
    }
}

let cache = null;

function loadDB() {
    if (cache) return cache;
    const stored = read();
    if (stored && stored.version === SEED.version) {
        cache = stored;
    } else {
        cache = structuredClone(SEED);
        if (stored) {
            for (const key of KEEP) if (stored[key] !== undefined) cache[key] = stored[key];
            // likes recorded against the old seed still count
            for (const film of cache.films) if ((cache.liked || []).includes(film.id)) film.likes += 1;
        }
        write(cache);
    }
    return cache;
}

function save() {
    write(loadDB());
}

// Turn a stored root-relative path into a URL that works from any page.
function url(path) {
    return new URL(path, ROOT).href;
}

function getFilm(id) {
    return loadDB().films.find((f) => f.id === id) || null;
}

function getFilms(list) {
    const { films } = loadDB();
    return list ? films.filter((f) => f.lists.includes(list)) : films;
}

function getFilmsByGenre(genre) {
    return loadDB().films.filter((f) => f.genres.includes(genre) && !f.wide);
}

function getGenres() {
    return loadDB().genres;
}

function getFaq() {
    return loadDB().faq;
}

function bumpFilm(id, field) {
    const film = getFilm(id);
    if (!film || typeof film[field] !== 'number') return null;
    film[field] += 1;
    save();
    return film;
}

function isLiked(id) {
    return loadDB().liked.includes(id);
}

function getLiked() {
    return loadDB().liked.map(getFilm).filter(Boolean);
}

// Like or unlike a film on this device. Returns the updated film.
function toggleLike(id) {
    const db = loadDB();
    const film = getFilm(id);
    if (!film) return null;
    const i = db.liked.indexOf(id);
    if (i === -1) {
        db.liked.unshift(id);
        film.likes += 1;
    } else {
        db.liked.splice(i, 1);
        film.likes -= 1;
    }
    save();
    return film;
}

// Opening a film counts a view and moves it to the top of history.
function openFilm(id) {
    const db = loadDB();
    bumpFilm(id, 'views');
    db.history = db.history.filter((h) => h.id !== id);
    db.history.unshift({ id, at: new Date().toISOString().slice(0, 16) });
    db.history = db.history.slice(0, 50);
    save();
}

function getHistory() {
    return loadDB().history.map((h) => ({ ...h, film: getFilm(h.id) })).filter((h) => h.film);
}

function clearHistory() {
    loadDB().history = [];
    save();
}

function getContinueWatching() {
    return loadDB().continueWatching.map((c) => ({ ...c, film: getFilm(c.id) })).filter((c) => c.film);
}

function getFriends() {
    return loadDB().friends;
}

function getDownloads() {
    return loadDB().downloads.map((d) => ({ ...d, film: getFilm(d.id) })).filter((d) => d.film);
}

function removeDownload(id) {
    const db = loadDB();
    db.downloads = db.downloads.filter((d) => d.id !== id);
    save();
}

function getParty() {
    return loadDB().party;
}

function getChat() {
    return loadDB().chat;
}

function addChat(from, text) {
    const db = loadDB();
    db.chat.push({ from, text });
    db.chat = db.chat.slice(-100);
    save();
}

function getSettings() {
    return loadDB().settings;
}

function saveSettings(patch) {
    const db = loadDB();
    db.settings = { ...db.settings, ...patch };
    save();
    return db.settings;
}

function resetDB() {
    localStorage.removeItem(DB_KEY);
    cache = null;
    return loadDB();
}

// Plain script (not a module) so pages also work when opened from disk.
window.HexaviewDB = {
    url, loadDB, resetDB,
    getFilm, getFilms, getFilmsByGenre, getGenres, getFaq,
    bumpFilm, openFilm, isLiked, getLiked, toggleLike,
    getHistory, clearHistory, getContinueWatching, getFriends,
    getDownloads, removeDownload, getParty, getChat, addChat,
    getSettings, saveSettings,
};
})();
