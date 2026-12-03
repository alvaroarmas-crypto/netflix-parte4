/**
 * Navigation.js
 * Este archivo gestiona la navegación entre las secciones de la aplicación.
 *
 * Cada sección (<section>) es una diapositiva de Swiper, así que se puede
 * cambiar de sección deslizando (gestos) o pulsando los enlaces <a> del menú.
 * Los enlaces usan tres atributos:
 *   - href:            la sección o ventana modal de destino (#search, #help-modal...)
 *   - navigation-type: "swiper" (cambia de diapositiva) o "modal" (abre una ventana modal)
 *   - animation-type:  la animación que se ejecuta al llegar ("fade", "slide-up" o "zoom")
 */

let swiper; // Instancia de Swiper

// ANIMACIONES (AnimeJS): una función por cada valor de animation-type
const animations = {
    "fade": (element) => anime({
        targets: [element],
        opacity: [0, 1],
        duration: 600,
        easing: 'easeOutQuad'
    }),
    "slide-up": (element) => anime({
        targets: [element],
        translateY: [60, 0],
        opacity: [0, 1],
        duration: 700,
        easing: 'easeOutCubic'
    }),
    "zoom": (element) => anime({
        targets: [element],
        scale: [0.85, 1],
        opacity: [0, 1],
        duration: 500,
        easing: 'easeOutBack'
    })
};

// Ejecuta la animación indicada en animation-type sobre un elemento
const runAnimation = (type, element) => {
    if (animations[type]) {
        animations[type](element);
    }
};

// Devuelve la posición (índice) de una sección dentro del Swiper
const sectionIndex = (id) => {
    const sections = document.querySelectorAll('.swiper-slide');
    let index = 0;
    for (let i = 0; i < sections.length; i++) {
        if (sections[i].id === id) {
            index = i;
        }
    }
    return index;
};

// Marca como activo el enlace del menú de la sección visible
const updateActiveLink = (id) => {
    const links = document.querySelectorAll('nav a');
    for (let i = 0; i < links.length; i++) {
        if (links[i].getAttribute('href') === '#' + id) {
            links[i].classList.add('active');
        } else {
            links[i].classList.remove('active');
        }
    }
};

// Va a una sección (también se usa desde Movies.js, por ejemplo al pulsar «Detalles»)
const goToSection = (id) => {
    swiper.slideTo(sectionIndex(id));
};

// Se ejecuta cada vez que cambia la diapositiva, ya sea por un clic o por un gesto
const onSectionChange = () => {
    const section = swiper.slides[swiper.activeIndex];
    const link = document.querySelector(`nav a[href="#${section.id}"]`);
    updateActiveLink(section.id);
    runAnimation(link.getAttribute('animation-type'), section.querySelector('.section-content'));
};


// VENTANAS MODALES
const openModal = (modal, animationType) => {
    modal.classList.add('open'); // visibility: visible (ver style.scss)
    anime({ targets: [modal], opacity: [0, 1], duration: 300, easing: 'linear' });
    runAnimation(animationType || 'zoom', modal.querySelector('.modal-box'));
};

const closeModal = (modal) => {
    anime({
        targets: [modal.querySelector('.modal-box')],
        scale: [1, 0.85],
        opacity: [1, 0],
        duration: 250,
        easing: 'easeInQuad'
    });
    anime({ targets: [modal], opacity: [1, 0], duration: 250, easing: 'linear' })
        .finished.then(() => modal.classList.remove('open'));
};

// Muestra un mensaje en la ventana modal de mensajes
const showMessage = (text) => {
    document.getElementById('message-text').innerHTML = text;
    openModal(document.getElementById('message-modal'), 'zoom');
};


document.addEventListener('DOMContentLoaded', () => {
    // Inicialización de Swiper
    swiper = new Swiper('.swiper', {
        autoHeight: true,               // Cada sección ocupa solo la altura de su contenido
        pagination: {
            el: '.swiper-pagination',
            clickable: true
        }
    });
    swiper.on('slideChange', onSectionChange);

    // Eventos de navegación de los enlaces <a>
    const links = document.querySelectorAll('nav a');
    links.forEach(link => {
        link.addEventListener('click', (event) => {
            event.preventDefault();
            const targetId = link.getAttribute('href').substring(1);
            const navigationType = link.getAttribute('navigation-type');
            const animationType = link.getAttribute('animation-type');

            if (navigationType === 'swiper') {
                goToSection(targetId);
            } else if (navigationType === 'modal') {
                openModal(document.getElementById(targetId), animationType);
            }
        });
    });

    // Cerrar las ventanas modales con su botón o pulsando fuera de la caja
    document.addEventListener('click', (event) => {
        if (event.target.matches('.modal-close')) {
            closeModal(document.getElementById(event.target.dataset.modal));
        } else if (event.target.matches('.modal.open')) {
            closeModal(event.target);
        }
    });

    // Animación inicial de la primera sección
    runAnimation('fade', document.querySelector('#search .section-content'));
});
