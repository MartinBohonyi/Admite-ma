// Se incarca in <head>, fara "defer": tema se aplica inainte sa se deseneze
// pagina, altfel apare un flash alb pe tema inchisa
(function () {
  var root = document.documentElement;

  var KEY = "theme";

  var query = window.matchMedia ? matchMedia("(prefers-color-scheme: dark)") : null;

  function saved() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }

  function system() {
    return query && query.matches ? "dark" : "light";
  }

  root.setAttribute("data-theme", saved() || system());

  // Cat timp vizitatorul nu a ales manual, urmarim sistemul
  if (query && query.addEventListener) {
    query.addEventListener("change", function () {
      if (!saved()) root.setAttribute("data-theme", system());
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    var btn = document.getElementById("theme");
    if (!btn) return;

    btn.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem(KEY, next); } catch (e) {}
    });
  });
})();
