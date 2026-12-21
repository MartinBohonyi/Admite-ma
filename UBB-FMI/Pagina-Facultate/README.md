# UBB – FMI · pagina Admite-mă!

```
index.html            pagina facultății (header, hero cu fotografie, carduri)
informatica.html      pagina departamentului de Informatică (text centrat + dropdown-uri)
css/
  variables.css       culorile și temele (luminos / întunecat)
  base.css            reset, tipografie, containerul .wrap
  header.css          logo, navigare, butoane, comutator temă
  hero.css            fundalul hero, fotografia (.art), blocul UBB, statistici
  cards.css           secțiunea „Discipline de admitere” și cardurile
  accordion.css       dropdown-urile (casetele albe animate)
  informatica.css     ajustări doar pentru pagina de Informatică
  responsive.css      reguli pentru tablete și telefoane
js/
  theme-init.js       aplică tema salvată înainte de afișare
  theme-toggle.js     butonul de schimbare a temei
  accordion.js        deschide/închide dropdown-urile, completează contorul
images/
  ubb-hero.webp       fotografia din hero (fațada întreagă, cu cerul transparent pe margini)
  ubb-hero-fronton.webp  varianta anterioară (doar frontonul), păstrată ca rezervă; nu e folosită

Cele mai folosite ajustări:
- **Poziția / dimensiunea fotografiei (desktop):** `.art` în `css/hero.css` (`top`, `width`).
- **Poziția fotografiei pe mobil:** `.art` în `css/responsive.css`.
- **Estomparea marginilor:** proprietățile `mask-image` ale lui `.art`.
- **Culori:** `css/variables.css`.
- **Fotografia:** înlocuiești `images/ubb-hero.webp` (păstrează același nume).
