// ==================================================
// IMAGINILE GRILELOR DE INFORMATICĂ
// Folosit de paginile de capitole și de examene.
// Se încarcă înaintea scriptului paginii.
// ==================================================


// ==================================================
// CADRUL UNEI IMAGINI
// La apăsare, imaginea se deschide mare (vezi FEREASTRA DE ZOOM)
// ==================================================

function imageFrame(image, extraClass) {

    const frame = document.createElement("div");

    frame.classList.add("question-media");

    if (extraClass) {
        frame.classList.add(extraClass);
    }

    // Imaginile sunt capturi făcute la 125% scalare; „1.25x” le arată
    // la mărimea lor reală, ca să nu fie întinse și neclare

    image.srcset = `${image.src} 1.25x`;

    frame.appendChild(image);

    // Pe telefon, imaginea lată se derulează în card (vezi grile.css)

    image.addEventListener("load", () => {
        frame.style.setProperty("--marime", `${image.naturalWidth}px`);
        updateScrollLine(frame);
    });

    new ResizeObserver(() => updateScrollLine(frame)).observe(frame);

    frame.addEventListener("scroll", () => updateScrollLine(frame));

    frame.addEventListener("click", () => openZoom(image));

    return frame;

}


// ==================================================
// FEREASTRA DE ZOOM (una singură, pentru toate grilele)
// Se închide cu X, cu Esc sau apăsând oriunde
// ==================================================

const zoomDialog = document.createElement("dialog");

zoomDialog.classList.add("zoom");

zoomDialog.setAttribute("aria-label", "Imaginea mărită");

zoomDialog.innerHTML = `
    <button type="button" class="zoom-inchide" aria-label="Închide">✕</button>
    <div class="zoom-zona" tabindex="0" autofocus><img alt=""></div>
`;

document.body.appendChild(zoomDialog);


const zoomArea = zoomDialog.querySelector(".zoom-zona");
const zoomImage = zoomDialog.querySelector("img");

function openZoom(image) {

    // Imaginea nu s-a încărcat: nu avem ce mări

    if (!image.naturalWidth) {
        return;
    }

    zoomImage.src = image.src;
    zoomImage.alt = image.alt;

    zoomDialog.showModal();


    // Cât de mare o arătăm: până la 150%, dar să se vadă întreagă
    // pe ecran. Nu scade sub mărimea reală: pe telefon, unde nu
    // încape, se derulează cu degetul.

    const realWidth = image.naturalWidth;     // include deja „1.25x”

    const freeWidth = zoomArea.clientWidth - 60;

    const freeHeight = zoomArea.clientHeight - 128;

    const wholeWidth = Math.min(
        realWidth * 1.5,
        freeWidth,
        freeHeight * realWidth / image.naturalHeight
    );

    zoomImage.style.width =
        `${Math.max(realWidth, wholeWidth)}px`;

    zoomArea.scrollTo(0, 0);

    updateScrollLine(zoomArea);

}

zoomArea.addEventListener("scroll", () => updateScrollLine(zoomArea));


zoomDialog.addEventListener("click", () => zoomDialog.close());


// ==================================================
// LUPA
// ==================================================

function createZoomButton(image) {

    const button = document.createElement("button");

    button.type = "button";
    button.className = "lupa";
    button.title = "Mărește imaginea";

    button.setAttribute("aria-label", "Mărește imaginea");

    button.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5M10.5 8v5M8 10.5h5"/></svg>';

    button.addEventListener("click", () => openZoom(image));

    return button;

}
