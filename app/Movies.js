/**
 * Movies.js
 * Búsqueda en TMDb (partes 2 y 3), detalles de una película y lista de favoritos.
 * Sigue el patrón MVC: modelo (localStorage), vistas (devuelven HTML) y controladores.
 */

// MODELO
localStorage.favoritos = localStorage.favoritos || "[]";

let searchResults = []; // Últimos resultados recibidos de TMDb

const getFavorites = () => JSON.parse(localStorage.favoritos);
const saveFavorites = (favorites) => {
    localStorage.favoritos = JSON.stringify(favorites);
};

const posterUrl = (path) => {
    if (path) {
        return `https://image.tmdb.org/t/p/w300${path}`;
    }
    return "files/noimage.png";
};

// Icono SVG del corazón (se anima en la Fase 4)
const heartIcon = `
    <svg class="heart" viewBox="0 0 24 24" width="22" height="22">
        <path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.5 2.9 4.5 6.6 4.5c2.1 0 3.6 1.2 4.4 2.5.8-1.3 2.3-2.5 4.4-2.5 3.7 0 5.7 4 4.2 7.3C19.5 16.4 12 21 12 21z"/>
    </svg>`;


// VISTAS
const resultsView = (results) => {
    if (results.length === 0) {
        return `<p class="hint">No se ha encontrado ninguna película con ese título. Prueba con otro.</p>`;
    }
    let view = `<div class="results-grid">`;
    for (let i = 0; i < results.length; i++) {
        view += `
        <div class="movie-card">
            <img src="${posterUrl(results[i].poster_path)}" onerror="this.src='files/noimage.png'">
            <h3>${results[i].title}</h3>
            <p class="date">${results[i].release_date || "Fecha desconocida"}</p>
            <div class="card-actions">
                <button class="details-btn" data-my-id="${i}">Detalles</button>
                <button class="fav-btn" data-my-id="${i}" title="Añadir a favoritos">${heartIcon}</button>
            </div>
        </div>`;
    }
    view += `</div>`;
    return view;
};


const detailsView = (movie, i) => {
    return `
    <div class="details">
        <img src="${posterUrl(movie.poster_path)}" onerror="this.src='files/noimage.png'">
        <div class="details-info">
            <h1>${movie.title}</h1>
            <p><b>Estreno:</b> ${movie.release_date || "desconocido"}</p>
            <p><b>Valoración:</b> ${movie.vote_average || "-"} / 10</p>
            <p>${movie.overview || "Sin sinopsis disponible."}</p>
            <button class="fav-btn" data-my-id="${i}" title="Añadir a favoritos">${heartIcon} Añadir a favoritos</button>
        </div>
    </div>`;
};


const favoritesView = (favorites) => {
    if (favorites.length === 0) {
        return `<li class="empty">Todavía no tienes favoritos. Búscalos en «Buscar» y pulsa el corazón.</li>`;
    }
    let view = "";
    for (let i = 0; i < favorites.length; i++) {
        view += `
        <li class="fav-item swiper-no-swiping" data-index="${i}">
            <span class="position">${i + 1}</span>
            <img src="${favorites[i].poster}" onerror="this.src='files/noimage.png'">
            <div>
                <h3>${favorites[i].title}</h3>
                <p class="date">${favorites[i].date || "Fecha desconocida"}</p>
            </div>
        </li>`;
    }
    return view;
};


// CONTROLADORES
const tmdbGet = (url) => {
    return fetch(url, {
        method: 'GET',
        headers: {
            accept: 'application/json',
            Authorization: `Bearer ${TMDB_TOKEN}`
        }
    });
};


const searchContr = async (query) => {
    const results = document.getElementById('results');
    if (query === "") {
        results.innerHTML = `<p class="hint">Escribe el título de una película antes de buscar.</p>`;
    } else if (/[<>{}\[\]\\#&%]/.test(query)) {
        results.innerHTML = `<p class="hint">El texto contiene caracteres no válidos. Usa solo letras, números y espacios.</p>`;
    } else {
        results.innerHTML = `<p class="hint">Buscando...</p>`;
        try {
            const response = await tmdbGet('https://api.themoviedb.org/3/search/movie?query=' + query);
            if (response.status === 401) {
                throw new Error("La clave API de TMDb no es válida.");
            }
            if (!response.ok) {
                throw new Error(`El servidor de TMDb ha respondido con el código ${response.status}.`);
            }
            const data = await response.json();
            searchResults = data.results;
            results.innerHTML = resultsView(searchResults);
        } catch (e) {
            if (e instanceof TypeError) {
                results.innerHTML = `<p class="hint">No se ha podido conectar con TMDb. Comprueba tu conexión a Internet.</p>`;
            } else {
                results.innerHTML = `<p class="hint">Error: ${e.message}</p>`;
            }
        }
    }
    swiper.updateAutoHeight();
};


const detailsContr = (i) => {
    document.getElementById('details-content').innerHTML = detailsView(searchResults[i], i);
    goToSection('details');
    swiper.updateAutoHeight();
};


const favoritesContr = () => {
    document.getElementById('fav-list').innerHTML = favoritesView(getFavorites());
    swiper.updateAutoHeight();
};


const addFavoriteContr = (i, button) => {
    const movie = searchResults[i];
    const favorites = getFavorites();
    let exists = false;
    for (let j = 0; j < favorites.length; j++) {
        if (favorites[j].id === movie.id) {
            exists = true;
        }
    }
    if (exists) {
        showMessage(`«${movie.title}» ya está en tus favoritos.`);
    } else {
        favorites.push({
            id: movie.id,
            title: movie.title,
            date: movie.release_date,
            poster: posterUrl(movie.poster_path)
        });
        saveFavorites(favorites);
        favoritesContr();
        heartAnimation(button);
        showMessage(`«${movie.title}» se ha añadido a tus favoritos.`);
    }
};


// Cambia una película de posición en la lista de favoritos (lo usa DragDrop.js)
const moveFavoriteContr = (from, to) => {
    const favorites = getFavorites();
    const movie = favorites.splice(from, 1)[0];
    favorites.splice(to, 0, movie);
    saveFavorites(favorites);
    favoritesContr();
};


// Pide confirmación antes de eliminar un favorito (lo usa DragDrop.js)
let pendingDelete = -1;

const confirmDeleteContr = (i) => {
    pendingDelete = i;
    document.getElementById('confirm-text').innerHTML =
        `¿Quieres eliminar «${getFavorites()[i].title}» de tus favoritos?`;
    openModal(document.getElementById('confirm-modal'), 'zoom');
};

const deleteFavoriteContr = () => {
    const favorites = getFavorites();
    favorites.splice(pendingDelete, 1);
    saveFavorites(favorites);
    favoritesContr();
    closeModal(document.getElementById('confirm-modal'));
};


// FASE 4: animación del icono SVG del corazón al añadir a favoritos
const heartAnimation = (button) => {
    const heart = button.querySelector('.heart');
    button.classList.add('is-favorite');
    anime({
        targets: [heart],
        scale: [1, 1.6, 1],
        rotate: [0, -15, 0],
        duration: 700,
        easing: 'easeInOutQuad'
    }).finished.then(() => {
        heart.style.transform = ""; // Devuelve el control a la transición CSS del :hover
    });
};


// ROUTER DE EVENTOS
document.addEventListener('click', (ev) => {
    if (ev.target.matches('.search-btn')) {
        searchContr(document.getElementById('query').value);
    } else if (ev.target.matches('.details-btn')) {
        detailsContr(Number(ev.target.dataset.myId));
    } else if (ev.target.matches('.fav-btn')) {
        addFavoriteContr(Number(ev.target.dataset.myId), ev.target);
    } else if (ev.target.matches('#confirm-yes')) {
        deleteFavoriteContr();
    } else if (ev.target.matches('#confirm-modal .modal-close') || ev.target.matches('#confirm-modal.open')) {
        favoritesContr(); // Devuelve a su sitio la película que se arrastró a la papelera
    }
});

document.addEventListener('keydown', (ev) => {
    if (ev.target.matches('#query') && ev.keyCode === 13) { // 13 = tecla Enter
        searchContr(ev.target.value);
    }
});

document.addEventListener('DOMContentLoaded', favoritesContr);
