// Lungimea și poziția liniei de derulare, în procente;
// o desenează .deruleaza din grile.css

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
