// ==================================================
// LINIA SUBȚIRE DE DERULARE (pe telefon)
// Arată cât se vede dintr-o formulă sau imagine prea lată și
// unde ai ajuns. O desenează css-ul (.deruleaza din grile.css);
// aici îi dăm lungimea și poziția, în procente.
// ==================================================

function updateScrollLine(element) {

    const hiddenWidth = element.scrollWidth - element.clientWidth;

    const scrolls = hiddenWidth > 8;

    element.classList.toggle("deruleaza", scrolls);

    if (scrolls) {

        const length = 100 * element.clientWidth / element.scrollWidth;
        const position = 100 * element.scrollLeft / hiddenWidth;

        element.style.setProperty("--linie-lungime", `${length}%`);
        element.style.setProperty("--linie-pozitie", `${position}%`);

    }

}
