// ==================================================
// EXAMENUL: două moduri, cu aceleași grile
//   Exersare  - verifici fiecare grilă când vrei
//   Simulare  - 3 ore, nota se calculează la final
// Grilele sunt create de loading-script.js, care apelează
// la final initExam(data)
// ==================================================

const DURATA_SIMULARE = 3 * 60 * 60 * 1000;    // 3 ore, ca la admitere
const INCERCARI_PANA_LA_RASPUNS = 2;

const resultCard = document.querySelector(".result-card");
const scoreText = document.querySelector(".score-text");
const progressText = document.querySelector(".progress-text");
const progressBar = document.querySelector(".progres");
const numbers = document.querySelector(".numere");
const legend = document.querySelector(".legenda");
const timerBox = document.querySelector(".cronometru");

const submitButton = document.querySelector(".submit-button");
const resetButton = document.querySelector(".reset-button");
const checkButton = document.querySelector(".nav-grile .check-button");

const panel = document.querySelector(".panou");
const backdrop = document.querySelector(".fundal");
const openPanelButton = document.querySelector(".deschide-panou");
const modeButtons = document.querySelectorAll(".moduri button");
const modeText = document.querySelector(".mod-descriere");

// Sunt câte două: sub grilă (desktop) și în bara de jos (telefon)

const previousButtons = document.querySelectorAll(".grila-anterioara");
const nextButtons = document.querySelectorAll(".grila-urmatoare");


// ==================================================
// ÎNTREBARE DE CONFIRMARE
// Răspunsul vine ca true (butonul plin) sau false
// ==================================================

const confirmDialog = document.querySelector(".intrebare");

function askUser(title, text, yesLabel, noLabel) {

    confirmDialog.querySelector("h2").textContent = title;
    confirmDialog.querySelector("p").textContent = text;
    confirmDialog.querySelector(".raspuns-da").textContent = yesLabel;
    confirmDialog.querySelector(".raspuns-nu").textContent = noLabel;

    confirmDialog.showModal();

    return new Promise(resolve => {

        confirmDialog.querySelector(".raspuns-da").onclick = () => {
            confirmDialog.close();
            resolve(true);
        };

        confirmDialog.querySelector(".raspuns-nu").onclick = () => {
            confirmDialog.close();
            resolve(false);
        };

        // Esc închide fereastra: înseamnă „nu”

        confirmDialog.oncancel = () => resolve(false);

    });

}


function initExam(data) {

    const questionCards = [...document.querySelectorAll(".question-card")];

    let mode = "exersare";         // fiecare examen începe cu exersarea
    let currentQuestion = 0;
    let testCorectat = false;      // simulare: nota a fost calculată
    let practiceGraded = false;    // exersare: se vede nota răspunsurilor de acum

    let deadline = 0;              // simulare: când se termină timpul
    let timerId = 0;
    let pausedLeft = 0;            // simulare: timpul rămas cât pagina e ascunsă
    let gradedLeft = 0;            // simulare: timpul rămas la calcularea notei
    let timeWasUp = false;


    // Variantele bifate la o grilă, de exemplu ["A", "C"]

    function getSelectedAnswers(card) {

        return [...card.querySelectorAll(".answer-letter.selected")].map(
            letter => letter.parentElement.dataset.answer
        );

    }

    function getLetters(card) {
        return card.querySelectorAll(".answer-letter");
    }


    // Corectă, parțială sau greșită (pentru culori și mesaje)

    function getStatus(questionData, selectedAnswers) {

        const correctAnswers = questionData.correctAnswer;

        const goodCount = selectedAnswers.filter(
            answer => correctAnswers.includes(answer)
        ).length;

        if (selectedAnswers.length === 0) {
            return "necompletata";
        }

        if (
            goodCount === correctAnswers.length &&
            goodCount === selectedAnswers.length
        ) {
            return "corecta";
        }

        return goodCount > 0 ? "partiala" : "gresita";

    }

    const STATUS_TEXT = {
        corecta: "corectă",
        partiala: "parțial corectă",
        gresita: "greșită",
        necompletata: "necompletată",
        completata: "completată",
        "": "necompletată"
    };


    // ==================================================
    // EXERSARE: starea fiecărei grile și mesajul din card
    // ==================================================

    const practice = questionCards.map(card => {

        const feedback = document.createElement("div");

        feedback.className = "feedback";
        feedback.hidden = true;

        feedback.innerHTML =
            '<p class="feedback-text" role="status"></p>' +
            '<button type="button" class="reveal-button">Afișează răspunsul corect</button>';

        card.appendChild(feedback);

        return {
            feedback: feedback,
            attempts: 0,          // încercări greșite sau incomplete
            lastChecked: "",      // ultima combinație verificată
            canReveal: false,
            locked: false,        // răspunsul corect a fost afișat
            status: ""            // rezultatul ultimei verificări
        };

    });


    function showFeedback(index, text, extraClass = "") {

        const state = practice[index];

        const feedbackText = state.feedback.querySelector(".feedback-text");

        feedbackText.textContent = text;
        feedbackText.className = `feedback-text ${extraClass}`;
        feedbackText.hidden = !text;

        state.feedback.querySelector(".reveal-button").hidden = !state.canReveal;

        state.feedback.hidden = !text && !state.canReveal;

    }


    function updateCheckButton() {

        const state = practice[currentQuestion];

        checkButton.hidden = mode !== "exersare";

        checkButton.textContent =
            state.locked ? "Încearcă din nou" : "Verifică răspunsul";

        checkButton.disabled =
            !state.locked &&
            getSelectedAnswers(questionCards[currentQuestion]).length === 0;

    }


    function checkQuestion() {

        if (mode !== "exersare") {
            return;
        }

        const index = currentQuestion;
        const card = questionCards[index];
        const state = practice[index];
        const questionData = data.questions[index];


        // „Încearcă din nou”: grila o ia de la capăt

        if (state.locked) {

            resetQuestion(index);

            hidePracticeGrade();
            updatePanel();
            updateCheckButton();
            saveProgress();

            return;

        }


        const selectedAnswers = getSelectedAnswers(card);

        if (selectedAnswers.length === 0) {
            return;
        }


        // Colorăm doar variantele bifate (răspunsul corect nu se arată încă)

        getLetters(card).forEach(letter => {

            letter.classList.remove("correct", "wrong", "correct-unselected");

            if (letter.classList.contains("selected")) {

                letter.classList.add(
                    questionData.correctAnswer.includes(
                        letter.parentElement.dataset.answer
                    )
                        ? "correct"
                        : "wrong"
                );

            }

        });


        const status = getStatus(questionData, selectedAnswers);

        state.status = status;


        // Aceeași combinație verificată de două ori se numără o singură dată

        const combination = selectedAnswers.join("");

        if (status !== "corecta" && combination !== state.lastChecked) {
            state.attempts++;
        }

        state.lastChecked = combination;

        state.canReveal =
            status !== "corecta" &&
            state.attempts >= INCERCARI_PANA_LA_RASPUNS;


        if (status === "corecta") {
            showFeedback(index, "Corect!", "bine");
        }
        else if (status === "partiala") {
            showFeedback(index, "Parțial corect!", "partial");
        }
        else {
            showFeedback(index, "Greșit!", "rau");
        }

        updatePanel();

        saveProgress();

    }


    function revealAnswer(index) {

        const card = questionCards[index];
        const state = practice[index];
        const correctAnswers = data.questions[index].correctAnswer;

        getLetters(card).forEach(letter => {

            const isCorrect =
                correctAnswers.includes(letter.parentElement.dataset.answer);

            const isSelected = letter.classList.contains("selected");

            letter.classList.toggle("correct", isCorrect && isSelected);
            letter.classList.toggle("wrong", !isCorrect && isSelected);
            letter.classList.toggle("correct-unselected", isCorrect && !isSelected);

        });

        // Grila se blochează până la „Încearcă din nou”

        state.attempts = 0;
        state.canReveal = false;
        state.locked = true;

        card.classList.add("blocat");

        showFeedback(index, "");

        updateCheckButton();

        saveProgress();

    }


    practice.forEach((state, index) => {

        state.feedback.querySelector(".reveal-button")
            .addEventListener("click", () => revealAnswer(index));

    });


    // O grilă revine la început (fără bife, culori, mesaje)

    function resetQuestion(index) {

        const state = practice[index];

        getLetters(questionCards[index]).forEach(letter => {

            letter.classList.remove(
                "selected",
                "correct",
                "wrong",
                "correct-unselected"
            );

        });

        questionCards[index].classList.remove("blocat");

        Object.assign(state, {
            attempts: 0,
            lastChecked: "",
            canReveal: false,
            locked: false,
            status: ""
        });

        showFeedback(index, "");

    }


    // ==================================================
    // PANOUL CU NUMERE
    // ==================================================

    questionCards.forEach((card, index) => {

        const button = document.createElement("button");

        button.type = "button";
        button.textContent = card.dataset.number;

        button.addEventListener("click", () => {
            closePanel();
            showQuestion(index);
        });

        numbers.appendChild(button);

    });


    function setStatus(index, className) {

        const button = numbers.children[index];

        button.className = className;

        button.setAttribute(
            "aria-label",
            `Grila ${questionCards[index].dataset.number}, ${STATUS_TEXT[className]}`
        );

    }


    function setLegend(totals) {

        const labels = legend.querySelectorAll("span");

        labels[0].textContent = `${totals.corecta} corecte`;
        labels[1].textContent = `${totals.partiala} parțiale`;
        labels[2].textContent = `${totals.gresita} greșite`;
        labels[3].textContent = `${totals.necompletata} necompletate`;

    }


    // Culorile și textul panoului, după mod

    function updatePanel() {

        if (mode === "simulare" && testCorectat) {
            return;           // după notă, culorile le pune gradeExam
        }

        let completed = 0;

        const totals = { corecta: 0, partiala: 0, gresita: 0, necompletata: 0 };

        questionCards.forEach((card, index) => {

            const hasAnswer = getSelectedAnswers(card).length > 0;

            if (mode === "exersare" && practice[index].status) {

                // Exersare: culoarea ultimei verificări

                const status = practice[index].status;

                totals[status]++;
                completed++;

                setStatus(index, status);

            }
            else {

                if (hasAnswer) {
                    completed++;
                }

                setStatus(index, hasAnswer ? "completata" : "");

            }

        });

        totals.necompletata = questionCards.length - completed;

        // La exersare, resetarea se poate apăsa doar dacă ai lucrat ceva

        resetButton.disabled =
            mode === "exersare" &&
            completed === 0 &&
            questionCards.every(card => getSelectedAnswers(card).length === 0);

        progressText.textContent =
            `${completed} din ${questionCards.length} completate`;

        progressBar.firstElementChild.style.width =
            `${100 * completed / questionCards.length}%`;

        if (mode === "exersare") {
            setLegend(totals);
        }

        numbers.children[currentQuestion].setAttribute("aria-current", "true");

    }


    // ==================================================
    // NAVIGAREA: se vede o singură grilă
    // ==================================================

    function showQuestion(index) {

        currentQuestion = index;

        questionCards.forEach((card, i) => {

            card.hidden = i !== index;

            numbers.children[i].toggleAttribute("aria-current", i === index);

        });

        previousButtons.forEach(button => {
            button.disabled = index === 0;
        });

        nextButtons.forEach(button => {
            button.disabled = index === questionCards.length - 1;
        });

        updateCheckButton();
        updatePhoneBar();
        saveProgress();


        // Dacă începutul grilei a rămas deasupra ecranului, urcăm la el

        const card = questionCards[index];

        if (card.getBoundingClientRect().top < 0) {
            card.scrollIntoView({ behavior: "instant" });
        }

    }


    function updatePhoneBar() {

        const number = questionCards[currentQuestion].dataset.number;

        // La Concurs 2022 există și grilele 20a, 20b...

        let label = number === String(currentQuestion + 1)
            ? `Grila ${number} din ${questionCards.length}`
            : `Grila ${number}`;

        if (mode === "simulare" && testCorectat) {
            label = `Nota ${scoreText.textContent}`;
        }
        else if (mode === "simulare") {
            label = `${number}/${questionCards.length} · ${formatTime(deadline - Date.now())}`;
        }

        openPanelButton.textContent = label;

    }


    previousButtons.forEach(button => {
        button.addEventListener("click", () => showQuestion(currentQuestion - 1));
    });

    nextButtons.forEach(button => {
        button.addEventListener("click", () => showQuestion(currentQuestion + 1));
    });

    checkButton.addEventListener("click", checkQuestion);


    // ==================================================
    // PANOUL PE TELEFON
    // ==================================================

    function openPanel() {

        panel.classList.add("deschis");

        backdrop.hidden = false;

        panel.scrollTop = 0;

    }

    function closePanel() {

        panel.classList.remove("deschis");

        backdrop.hidden = true;

    }

    openPanelButton.addEventListener("click", openPanel);

    backdrop.addEventListener("click", closePanel);

    document.querySelector(".panou-inchide")
        .addEventListener("click", closePanel);

    document.addEventListener("keydown", event => {

        if (event.key === "Escape") {
            closePanel();
        }

    });


    // ==================================================
    // SELECTARE / DESELECTARE RĂSPUNSURI
    // ==================================================

    questionCards.forEach((card, index) => {

        card.querySelectorAll(".answer-option").forEach(option => {

            option.addEventListener("click", () => {

                // Simulare după notă, sau exersare după afișarea răspunsului

                if (
                    (mode === "simulare" && testCorectat) ||
                    (mode === "exersare" && practice[index].locked)
                ) {
                    return;
                }

                const letter = option.querySelector(".answer-letter");

                // Doar varianta apăsată își pierde culoarea

                letter.classList.remove("correct", "wrong");

                letter.classList.toggle("selected");

                if (mode === "exersare") {
                    showFeedback(index, "");
                    hidePracticeGrade();
                }

                updatePanel();
                updateCheckButton();
                saveProgress();

            });

        });

    });


    // ==================================================
    // SIMULARE: CRONOMETRUL
    // ==================================================

    function formatTime(milliseconds) {

        const seconds = Math.max(0, Math.round(milliseconds / 1000));

        const h = Math.floor(seconds / 3600);
        const m = String(Math.floor(seconds / 60) % 60).padStart(2, "0");
        const s = String(seconds % 60).padStart(2, "0");

        return `${h}:${m}:${s}`;

    }


    function tick() {

        const left = deadline - Date.now();

        timerBox.querySelector("strong").textContent = formatTime(left);

        timerBox.classList.toggle("putin", left <= 10 * 60 * 1000);

        updatePhoneBar();

        saveProgress();

        // Timpul a expirat: nota se calculează singură

        if (left <= 0) {
            gradeExam(true);
        }

    }


    function startTimer(timeLeft = DURATA_SIMULARE) {

        stopTimer();

        pausedLeft = 0;

        deadline = Date.now() + timeLeft;

        timerBox.querySelector("p").textContent = "Timp rămas";

        timerBox.hidden = false;

        // Întâi pornim intervalul, ca prima salvare să știe că timpul curge

        timerId = setInterval(tick, 1000);

        tick();

    }

    function stopTimer() {

        clearInterval(timerId);

        timerId = 0;

    }


    // Timpul curge doar cât examenul e pe ecran: se oprește când închizi
    // pagina, schimbi tab-ul sau ieși din browser pe telefon

    function getTimeLeft() {

        if (testCorectat) {
            return gradedLeft;
        }

        return timerId ? Math.max(0, deadline - Date.now()) : pausedLeft;

    }

    document.addEventListener("visibilitychange", () => {

        if (mode !== "simulare" || testCorectat) {
            return;
        }

        if (document.hidden && timerId) {

            pausedLeft = getTimeLeft();

            stopTimer();

            saveProgress();

        }
        else if (!document.hidden && !timerId) {

            startTimer(pausedLeft);

        }

    });


    // ==================================================
    // SIMULARE: PUNCTAJUL UNEI GRILE
    // ==================================================

    function getQuestionScore(questionData, selectedAnswers) {

        const correctAnswers = questionData.correctAnswer;

        const p = questionData.points;

        const t = correctAnswers.length;

        const pointsPerCorrect = p / t;

        const penaltyPerWrong = -0.66 * p / t;


        let questionScore = 0;

        // Toate variantele bifate, deși nu toate sunt corecte: 0 puncte

        if (
            selectedAnswers.length === questionData.answers.length &&
            correctAnswers.length !== questionData.answers.length
        ) {
            return 0;
        }

        selectedAnswers.forEach(answer => {

            questionScore += correctAnswers.includes(answer)
                ? pointsPerCorrect
                : penaltyPerWrong;

        });


        // Punctajul unei grile nu poate fi negativ

        return Math.max(0, questionScore);

    }


    // ==================================================
    // SIMULARE: CALCULEAZĂ NOTA
    // ==================================================

    function gradeExam(timeIsUp = false) {

        if (testCorectat) {
            return;
        }

        testCorectat = true;

        stopTimer();

        if (confirmDialog.open) {
            confirmDialog.close();
        }


        // Cât timp a durat (sau că a expirat)

        gradedLeft = timeIsUp ? 0 : Math.max(0, deadline - Date.now());
        timeWasUp = timeIsUp;

        const used = DURATA_SIMULARE - gradedLeft;

        timerBox.classList.remove("putin");

        timerBox.querySelector("p").textContent =
            timeIsUp ? "Timpul a expirat" : "Timp folosit";

        timerBox.querySelector("strong").textContent = formatTime(used);


        let scor = 0;

        const totals = { corecta: 0, partiala: 0, gresita: 0, necompletata: 0 };

        questionCards.forEach((card, index) => {

            const questionData = data.questions[index];

            const correctAnswers = questionData.correctAnswer;

            const selectedAnswers = getSelectedAnswers(card);

            scor += getQuestionScore(questionData, selectedAnswers);


            // Colorăm variantele

            card.classList.add("blocat");

            getLetters(card).forEach(letter => {

                const isSelected = letter.classList.contains("selected");

                if (correctAnswers.includes(letter.parentElement.dataset.answer)) {
                    letter.classList.add(
                        isSelected ? "correct" : "correct-unselected"
                    );
                }
                else if (isSelected) {
                    letter.classList.add("wrong");
                }

            });


            // Colorăm numărul din panou

            const status = getStatus(questionData, selectedAnswers);

            totals[status]++;

            setStatus(index, status);

        });


        // Nota: 1 punct din oficiu + punctajul grilelor

        const nota = scor + 1;

        scoreText.textContent = nota.toFixed(2).replace(".", ",");

        setLegend(totals);

        updateLayout();

        showQuestion(currentQuestion);

        openPanel();     // pe desktop, panoul e mereu deschis

        saveProgress();

    }


    submitButton.addEventListener("click", async () => {

        const empty = questionCards.filter(
            card => getSelectedAnswers(card).length === 0
        ).length;

        if (empty > 0) {

            const title = empty === 1
                ? "Ai o grilă fără răspuns"
                : `Ai ${empty} ${empty > 19 ? "de grile" : "grile"} fără răspuns`;

            const grade = await askUser(
                title,
                "Grilele necompletate primesc 0 puncte.",
                "Calculează nota",
                "Mă întorc la grile"
            );

            if (!grade) {

                // Ne întoarcem la prima grilă fără răspuns

                closePanel();

                showQuestion(
                    questionCards.findIndex(
                        card => getSelectedAnswers(card).length === 0
                    )
                );

                return;

            }

        }

        if (mode === "exersare") {
            gradePractice();
        }
        else {
            gradeExam();
        }

    });


    // ==================================================
    // EXERSARE: NOTA RĂSPUNSURILOR DE ACUM
    // Aceeași formulă ca la simulare; grilele nu se blochează,
    // iar nota dispare când schimbi un răspuns
    // ==================================================

    function gradePractice() {

        let scor = 0;

        questionCards.forEach((card, index) => {
            scor += getQuestionScore(data.questions[index], getSelectedAnswers(card));
        });

        scoreText.textContent = (scor + 1).toFixed(2).replace(".", ",");

        practiceGraded = true;

        updateLayout();

        openPanel();

    }

    function hidePracticeGrade() {

        if (practiceGraded) {
            practiceGraded = false;
            updateLayout();
        }

    }


    // ==================================================
    // DE LA CAPĂT (Reia examenul / schimbarea modului)
    // ==================================================

    function resetAll() {

        testCorectat = false;
        practiceGraded = false;
        pausedLeft = 0;
        gradedLeft = 0;
        timeWasUp = false;

        stopTimer();

        questionCards.forEach((card, index) => resetQuestion(index));

    }


    // Ce se vede în fiecare mod

    function updateLayout() {

        const isSimulation = mode === "simulare";
        const graded = isSimulation && testCorectat;

        modeButtons.forEach(button => {
            button.setAttribute("aria-pressed", String(button.dataset.mod === mode));
        });

        const waiting = isSimulation ? null : loadProgress("simulare");

        modeText.textContent = isSimulation
            ? "Ai 3 ore, ca la examen. Nota și răspunsurile corecte le afli la final."
            : waiting && !waiting.graded
            ? "Ai o simulare începută. Apasă „Simulare examen” ca să o continui."
            : "Rezolvi grilele în ritmul tău și te verifici pe parcurs.";

        timerBox.hidden = !isSimulation;
        resultCard.hidden = !graded && !(practiceGraded && !isSimulation);

        // Exersare: se vede mereu. Simulare: doar după notă

        resetButton.hidden = isSimulation && !graded;
        resetButton.textContent =
            isSimulation ? "Reia examenul" : "Resetează răspunsurile";

        submitButton.hidden = graded;
        progressText.hidden = graded;
        progressBar.hidden = graded;
        legend.hidden = isSimulation && !graded;

    }


    function startMode(newMode) {

        mode = newMode;

        resetAll();

        updateLayout();

        if (mode === "simulare") {
            startTimer();
        }

        updatePanel();

        closePanel();

        showQuestion(0);

        saveProgress();

    }


    // ==================================================
    // PROGRESUL SALVAT ÎN BROWSER (localStorage)
    // Fiecare examen are două salvări: una la exersare, una la simulare.
    // Schimbarea modului nu șterge nimic; resetarea o ia de la capăt
    // ==================================================

    const STORAGE_KEY =
        "progres:" + location.pathname + "?" +
        new URLSearchParams(location.search).get("exam");

    function getStorageKey(savedMode) {
        return savedMode === "simulare" ? STORAGE_KEY + ":simulare" : STORAGE_KEY;
    }

    let restoring = false;     // în timpul restaurării nu salvăm


    function saveProgress() {

        if (restoring) {
            return;
        }

        const progress = {
            mode: mode,
            current: currentQuestion,
            selected: questionCards.map(getSelectedAnswers),
            timeLeft: getTimeLeft(),
            graded: testCorectat,
            timeWasUp: timeWasUp
        };

        // La exersare păstrăm și verificările: culori, mesaje, încercări

        if (mode === "exersare") {

            progress.practice = practice.map((state, index) => ({
                attempts: state.attempts,
                lastChecked: state.lastChecked,
                canReveal: state.canReveal,
                locked: state.locked,
                status: state.status,
                letters: [...getLetters(questionCards[index])].map(
                    letter => letter.className
                ),
                message: state.feedback.querySelector(".feedback-text").textContent,
                messageClass: state.feedback.querySelector(".feedback-text").className
            }));

        }

        try {
            localStorage.setItem(getStorageKey(mode), JSON.stringify(progress));
        }
        catch (error) {
            // Browserul nu permite salvarea: examenul merge și fără ea
        }

    }


    function loadProgress(savedMode) {

        try {

            const progress = JSON.parse(localStorage.getItem(getStorageKey(savedMode)));

            // Salvarea trebuie să se potrivească cu examenul de acum

            if (
                progress &&
                progress.mode === savedMode &&
                Array.isArray(progress.selected) &&
                progress.selected.length === questionCards.length
            ) {

                // O simulare fără niciun răspuns începe din nou, cu tot timpul

                const isEmpty =
                    savedMode === "simulare" &&
                    !progress.graded &&
                    progress.selected.every(answers => answers.length === 0);

                return isEmpty ? null : progress;

            }

        }
        catch (error) {
            // Salvare stricată sau indisponibilă: pornim de la zero
        }

        return null;

    }


    // Înainte era o singură salvare: dacă e o simulare, o mutăm la locul ei

    function moveOldSimulation() {

        try {

            const saved = localStorage.getItem(STORAGE_KEY);

            if (saved && JSON.parse(saved).mode === "simulare") {
                localStorage.setItem(getStorageKey("simulare"), saved);
                localStorage.removeItem(STORAGE_KEY);
            }

        }
        catch (error) {
            // Salvare stricată sau indisponibilă: nu avem ce muta
        }

    }


    // Deschide un mod: continuă ce e salvat sau pornește de la zero

    function openMode(newMode) {

        const progress = loadProgress(newMode);

        if (progress) {
            restoreProgress(progress);
        }
        else {
            startMode(newMode);
        }

    }


    function restoreProgress(progress) {

        restoring = true;

        mode = progress.mode;

        resetAll();

        questionCards.forEach((card, index) => {

            getLetters(card).forEach(letter => {

                if (progress.selected[index].includes(letter.parentElement.dataset.answer)) {
                    letter.classList.add("selected");
                }

            });

        });


        if (mode === "exersare" && Array.isArray(progress.practice)) {

            progress.practice.forEach((saved, index) => {

                const state = practice[index];

                if (!state || !saved) {
                    return;
                }

                state.attempts = saved.attempts || 0;
                state.lastChecked = saved.lastChecked || "";
                state.canReveal = Boolean(saved.canReveal);
                state.locked = Boolean(saved.locked);
                state.status = saved.status || "";

                getLetters(questionCards[index]).forEach((letter, i) => {

                    if (saved.letters && saved.letters[i]) {
                        letter.className = saved.letters[i];
                    }

                });

                questionCards[index].classList.toggle("blocat", state.locked);

                const messageClass =
                    String(saved.messageClass || "").replace("feedback-text", "").trim();

                showFeedback(index, saved.message || "", messageClass);

            });

        }

        updateLayout();
        updatePanel();

        const timeLeft = Math.max(0, Number(progress.timeLeft) || 0);

        if (mode === "simulare" && progress.graded) {

            deadline = Date.now() + timeLeft;

            gradeExam(Boolean(progress.timeWasUp));

            closePanel();       // pe telefon nu deschidem panoul singuri

        }
        else if (mode === "simulare") {

            startTimer(timeLeft);

        }

        const current = Number(progress.current) || 0;

        showQuestion(Math.min(Math.max(current, 0), questionCards.length - 1));

        restoring = false;

        saveProgress();

    }


    resetButton.addEventListener("click", async () => {

        if (mode === "exersare") {

            const reset = await askUser(
                "Resetezi răspunsurile?",
                "Răspunsurile și verificările de la acest examen se vor șterge.",
                "Da, resetează",
                "Le păstrez"
            );

            if (!reset) {
                return;
            }

        }

        startMode(mode);

    });


    modeButtons.forEach(button => {

        button.addEventListener("click", () => {

            const newMode = button.dataset.mod;

            if (newMode === mode) {
                return;
            }

            // Simularea se oprește din timp și așteaptă până revii la ea

            if (timerId) {

                pausedLeft = getTimeLeft();

                stopTimer();

            }

            saveProgress();

            openMode(newMode);

        });

    });


    // ==================================================
    // PORNIRE
    // ==================================================

    // Examenul se deschide mereu în Exersare

    moveOldSimulation();

    openMode("exersare");

    // Răspunsurile se păstrează, dar examenul se deschide mereu la prima grilă

    showQuestion(0);

    panel.hidden = false;

    document.querySelector(".nav-grile").hidden = false;

    document.querySelector(".bara-jos").hidden = false;

}
