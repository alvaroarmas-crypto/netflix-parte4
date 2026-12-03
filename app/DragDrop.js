/**
 * DragDrop.js
 * Drag and drop de la lista de favoritos con Interact.js:
 *   - Arrastrar una película arriba o abajo cambia su posición en la lista.
 *   - Soltarla en la papelera (dropzone) la elimina, tras pedir confirmación.
 */

let overTrash = false; // Indica si el elemento arrastrado está encima de la papelera

// Calcula en qué posición de la lista se ha soltado el elemento
const dropIndex = (dragged, pointerY) => {
    const items = document.querySelectorAll('.fav-item');
    let index = 0;
    for (let i = 0; i < items.length; i++) {
        const box = items[i].getBoundingClientRect();
        if (items[i] !== dragged && box.top + box.height / 2 < pointerY) {
            index = index + 1;
        }
    }
    return index;
};


// Elementos arrastrables: cada película de la lista de favoritos
interact('.fav-item').draggable({
    onstart: (ev) => {
        overTrash = false;
        ev.target.classList.add('dragging');
    },
    onmove: (ev) => {
        // Cada elemento guarda su propia posición acumulada en data-x y data-y
        const x = (Number(ev.target.dataset.x) || 0) + ev.dx;
        const y = (Number(ev.target.dataset.y) || 0) + ev.dy;
        ev.target.style.transform = `translate(${x}px, ${y}px)`;
        ev.target.dataset.x = x;
        ev.target.dataset.y = y;
    },
    onend: (ev) => {
        ev.target.classList.remove('dragging');
        if (!overTrash) {
            const from = Number(ev.target.dataset.index);
            const to = dropIndex(ev.target, ev.client.y);
            moveFavoriteContr(from, to); // Vuelve a pintar la lista en el nuevo orden
        }
    }
});


// Zona de destino (dropzone): la papelera
interact('#trash').dropzone({
    accept: '.fav-item',
    ondragenter: (ev) => {
        overTrash = true;
        ev.target.classList.add('drop-active');
    },
    ondragleave: (ev) => {
        overTrash = false;
        ev.target.classList.remove('drop-active');
    },
    ondrop: (ev) => {
        ev.target.classList.remove('drop-active');
        confirmDeleteContr(Number(ev.relatedTarget.dataset.index));
    }
});
