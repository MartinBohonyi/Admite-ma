// ==================================================
// FORMULELE PREA LUNGI PENTRU ECRAN
// O formulă mai lată decât textul se micșorează cât să încapă.
// Dacă ar ajunge sub 60%, nu s-ar mai citi: o lăsăm la 80%
// și se derulează în locul ei (vezi grile.css).
// ==================================================

const MARIME_MINIMA = 0.6;
const MARIME_LA_DERULARE = 0.8;

function fitFormulas(text) {

    const formulas = [...text.querySelectorAll("mjx-container")];

    // Pornim de la mărimea pusă de MathJax

    formulas.forEach(formula => {
        formula.dataset.marime ??= formula.style.fontSize || "100%";
        formula.style.fontSize = formula.dataset.marime;
    });

    const space = text.clientWidth - parseFloat(getComputedStyle(text).paddingRight);

    formulas.forEach(formula => {

        // Semnul lipit de formulă trebuie să încapă și el

        const group = formula.closest(".formula-cu-semn");

        const width =
            (group || formula.firstElementChild).getBoundingClientRect().width;

        if (space > 0 && width > space + 2) {     // 2px: rotunjirile browserului

            const needed = (space - 1) / width;

            const scale = needed < MARIME_MINIMA ? MARIME_LA_DERULARE : needed;

            formula.style.fontSize = `${parseFloat(formula.dataset.marime) * scale}%`;

        }

    });

    updateScrollLine(text);

}

// Semnul de după formulă nu trebuie să ajungă singur pe rândul următor.
// Îl ținem lângă formulă.

function keepPunctuation(formula) {

    // Formula mutată lângă semn este anunțată din nou: e deja rezolvată.
    // Cele cu „display” stau singure pe rândul lor.

    if (formula.closest(".formula-cu-semn") || formula.hasAttribute("display")) {
        return;
    }

    const next = formula.nextSibling;

    if (!next || next.nodeType !== Node.TEXT_NODE) {
        return;
    }

    const sign = next.data.match(/^\s*([.,;:!?)]+)/);

    if (!sign) {
        return;
    }

    next.data = next.data.slice(sign[0].length);

    const group = document.createElement("span");

    group.className = "formula-cu-semn";

    formula.before(group);
    group.append(formula, sign[1]);

}

// Refacem calculul când grila apare pe ecran sau când se rotește telefonul

const lastWidth = new WeakMap();

const sizeWatcher = new ResizeObserver(entries => {

    entries.forEach(({ target }) => {

        if (target.clientWidth !== lastWidth.get(target)) {
            fitFormulas(target);
            lastWidth.set(target, target.clientWidth);
        }

    });

});

// Urmărim formulele care apar în pagină: puse de MathJax direct în text
// sau venite odată cu un card gata pregătit (indicația de rezolvare)

function watchFormula(formula) {

    keepPunctuation(formula);

    const text = formula.closest(
        ".question-context, .question-text, .answer-text, .hint-text"
    );

    if (text) {
        sizeWatcher.observe(text);
        text.onscroll = () => updateScrollLine(text);
    }

}

new MutationObserver(changes => {

    changes.forEach(change => change.addedNodes.forEach(node => {

        if (node.nodeType !== Node.ELEMENT_NODE || !node.isConnected) {
            return;
        }

        if (node.nodeName === "MJX-CONTAINER") {
            watchFormula(node);
        } else {
            node.querySelectorAll("mjx-container").forEach(watchFormula);
        }

    }));

}).observe(document.querySelector("main"), { childList: true, subtree: true });
