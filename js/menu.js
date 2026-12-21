/* ==========================================================================
   menu.js  -  MENIUL DE MOBIL

   Butonul cu trei linii deschide / inchide meniul din header.
   Aici doar punem clasa "is-open"; aspectul este in css/layout.css.
   ========================================================================== */
(function () {
  var button = document.querySelector(".site-burger");
  var menu = document.querySelector(".site-menu");
  if (!button || !menu) return;

  function setOpen(open) {
    menu.classList.toggle("is-open", open);
    button.setAttribute("aria-expanded", open);
    button.setAttribute("aria-label", open ? "Închide meniul" : "Deschide meniul");
  }

  button.addEventListener("click", function () {
    setOpen(!menu.classList.contains("is-open"));
  });

  // Dupa ce alegi un link, meniul se inchide
  menu.addEventListener("click", function (event) {
    if (event.target.closest("a")) setOpen(false);
  });

  // Tasta Esc inchide meniul si readuce focusul pe buton
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && menu.classList.contains("is-open")) {
      setOpen(false);
      button.focus();
    }
  });
})();
