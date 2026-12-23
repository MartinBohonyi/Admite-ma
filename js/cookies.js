// ==================================================
// MESAJUL DE COOKIES ȘI GOOGLE ANALYTICS
// Google Analytics se încarcă DOAR după ce vizitatorul
// apasă „Accept”. Alegerea se ține minte în browser și se
// poate schimba din linkul „Cookies” din subsol.
// Aspectul este în css/layout.css.
// ==================================================

const ANALYTICS_ID = "G-C263R13KZR";
const COOKIES_KEY = "cookies";      // "accept" sau "refuz", apoi data alegerii
const COOKIES_DAYS = 365;           // după un an întrebăm din nou

let cookiesChoice = null;

try {
    const [choice, time] = (localStorage.getItem(COOKIES_KEY) ?? "").split("|");

    const days = (Date.now() - Number(time)) / (24 * 60 * 60 * 1000);

    if (choice && days < COOKIES_DAYS) {
        cookiesChoice = choice;
    }

} catch (error) {
    // Browserul nu permite salvarea: întrebăm la fiecare vizită
}


// ==================================================
// GOOGLE ANALYTICS
// ==================================================

window.dataLayer = window.dataLayer || [];

function gtag() {
    dataLayer.push(arguments);
}

function startAnalytics() {

    window[`ga-disable-${ANALYTICS_ID}`] = false;

    if (document.querySelector("#google-analytics")) {
        return;
    }

    const script = document.createElement("script");

    script.id = "google-analytics";
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${ANALYTICS_ID}`;

    document.head.append(script);

    gtag("js", new Date());

    // Doar statistici, fără date pentru reclame

    gtag("config", ANALYTICS_ID, {
        cookie_expires: COOKIES_DAYS * 24 * 60 * 60,
        allow_google_signals: false,
        allow_ad_personalization_signals: false
    });

}

function stopAnalytics() {

    window[`ga-disable-${ANALYTICS_ID}`] = true;

    // Google Analytics ține unele date câteva secunde înainte să le trimită.
    // Dacă pornise deja, îi blocăm orice trimitere până la următoarea pagină:
    // pagina mai poate cere date doar de la noi și de la jsDelivr (formulele)

    if (document.querySelector("#google-analytics") && !document.querySelector("#fara-google")) {

        const rule = document.createElement("meta");

        rule.id = "fara-google";
        rule.httpEquiv = "Content-Security-Policy";
        rule.content = "connect-src 'self' https://cdn.jsdelivr.net; img-src 'self' data:";

        document.head.append(rule);

    }

    // Ștergem cookie-urile puse de Google Analytics (_ga, _ga_...)

    document.cookie.split("; ").forEach(cookie => {

        const name = cookie.split("=")[0];

        if (name.startsWith("_ga")) {
            document.cookie = `${name}=; path=/; max-age=0`;
            document.cookie = `${name}=; path=/; max-age=0; domain=.${location.hostname}`;
        }

    });

}


// ==================================================
// MESAJUL
// ==================================================

function chooseCookies(choice) {

    cookiesChoice = choice;

    try {
        localStorage.setItem(COOKIES_KEY, `${choice}|${Date.now()}`);
    } catch (error) {}

    if (choice === "accept") {
        startAnalytics();
    } else {
        stopAnalytics();
    }

    document.querySelector(".cookies")?.remove();

}

function showCookies() {

    if (document.querySelector(".cookies")) {
        return;
    }

    const message = document.createElement("section");

    message.className = "cookies";
    message.setAttribute("aria-label", "Cookies");

    message.innerHTML = `
        <span class="cookies-icon" aria-hidden="true">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 3a9 9 0 1 0 9 9 4 4 0 0 1-4.6-4.4A4 4 0 0 1 12 3z"/>
                <path d="M8.5 10h.01M8 15h.01M12.5 13h.01M15 17h.01" stroke-width="2.4"/>
            </svg>
        </span>
        <div class="cookies-text">
            <h2>Setări cookies</h2>
            <p>Modulele cookie Google Analytics ne ajută să măsurăm traficul și să îmbunătățim experiența pe platformă. <a href="/confidentialitate.html">Află mai mult</a></p>
        </div>
        <div class="cookies-buttons">
            <button class="site-btn" type="button" data-choice="refuz">Refuz</button>
            <button class="site-btn site-btn-fill" type="button" data-choice="accept">Accept</button>
        </div>`;

    // Dacă a ales deja, îi arătăm ce a ales

    if (cookiesChoice) {
        message.querySelector("p").append(
            cookiesChoice === "accept" ? " · Ai ales: Accept" : " · Ai ales: Refuz"
        );
    }

    message.addEventListener("click", event => {

        const button = event.target.closest("[data-choice]");

        if (button) {
            chooseCookies(button.dataset.choice);
        }

    });

    document.body.append(message);

}


// ==================================================
// LA DESCHIDEREA PAGINII
// ==================================================

// Fără un acord valabil ștergem și cookie-urile rămase: de la versiunea
// veche a site-ului sau de la un acord mai vechi de un an

if (cookiesChoice === "accept") {
    startAnalytics();
} else {
    stopAnalytics();
}

// Dacă alege în altă filă, respectăm alegerea și aici

window.addEventListener("storage", event => {

    if (event.key !== COOKIES_KEY || !event.newValue) {
        return;
    }

    cookiesChoice = event.newValue.split("|")[0];

    if (cookiesChoice === "accept") {
        startAnalytics();
    } else {
        stopAnalytics();
    }

    document.querySelector(".cookies")?.remove();

});

const copyright = document.querySelector(".site-footer .copy");

// Linkul „Cookies” stă în subsol; o pagină fără subsol nu arată mesajul

if (copyright) {

    const link = document.createElement("button");

    link.type = "button";
    link.className = "cookies-link";
    link.textContent = "Cookies";
    link.addEventListener("click", showCookies);

    copyright.querySelector("br").before(" · ", link);

    if (!cookiesChoice) {
        showCookies();
    }

}
