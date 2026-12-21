/* ==========================================================================
   theme.js  -  TEMA DESCHISA / INCHISA

   Ce face acest fisier, pe scurt:
     1. Cand se deschide pagina, alege tema:
          - cea salvata de vizitator data trecuta, daca exista;
          - altfel, cea a telefonului/calculatorului lui (deschis sau inchis).
     2. Cand vizitatorul apasa butonul luna/soare, schimba tema si o salveaza.

   Cum "schimba tema"? Pune pe elementul <html> atributul
   data-theme="light" sau data-theme="dark". Restul il face CSS-ul din
   tokens.css, care are culori diferite pentru fiecare.

   IMPORTANT: in index.html acest fisier trebuie sa ramana in <head>, FARA
   "defer". Asa tema se aplica inainte sa se deseneze pagina si nu apare
   un flash alb cand folosesti tema inchisa.

   Nu e nevoie sa modifici nimic aici ca sa schimbi culori sau texte.
   ========================================================================== */
(function () {
  // Elementul <html> (pe el punem data-theme)
  var root = document.documentElement;

  // Numele sub care retinem alegerea in browser (localStorage)
  var KEY = "theme";

  // Intreaba browserul daca sistemul foloseste tema inchisa
  var query = window.matchMedia ? matchMedia("(prefers-color-scheme: dark)") : null;

  // Citeste tema salvata ("light" / "dark"). Daca nu se poate, returneaza null.
  function saved() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }

  // Tema sistemului: "dark" daca e setata tema inchisa, altfel "light"
  function system() {
    return query && query.matches ? "dark" : "light";
  }

  // PASUL 1: aplica tema la deschiderea paginii (cea salvata, altfel a sistemului)
  root.setAttribute("data-theme", saved() || system());

  // Daca vizitatorul nu a ales niciodata manual, urmarim sistemul
  // (ex. telefonul trece automat pe tema inchisa seara)
  if (query && query.addEventListener) {
    query.addEventListener("change", function () {
      if (!saved()) root.setAttribute("data-theme", system());
    });
  }

  // PASUL 2: dupa ce s-a incarcat pagina, activam butonul cu id="theme"
  document.addEventListener("DOMContentLoaded", function () {
    var btn = document.getElementById("theme");
    if (!btn) return;                       // daca butonul nu exista, nu facem nimic

    btn.addEventListener("click", function () {
      // Daca e tema inchisa trecem la deschisa, si invers
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      // Salvam alegerea ca sa ramana si la urmatoarea vizita
      try { localStorage.setItem(KEY, next); } catch (e) {}
    });
  });
})();
