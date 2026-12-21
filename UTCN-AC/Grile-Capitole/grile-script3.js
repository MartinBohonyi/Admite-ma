// ==================================================
// EXAMENE JSON
// ==================================================

const examene = [
    "../../Examene/Admitere-2026/exam.json",
    "../../Examene/Admitere-2025/exam.json",
    "../../Examene/Admitere-2024/exam.json",
    "../../Examene/Admitere-2023/exam.json",
    "../../Examene/Admitere-2022/exam.json",
    "../../Examene/Admitere-2021/exam.json",
    "../../Examene/Admitere-2019/exam.json",
    "../../Examene/Admitere-2018/exam.json",
    "../../Examene/Admitere-2017/exam.json",

    "../../Examene/Simulare-2026/exam.json",
    "../../Examene/Simulare-2025/exam.json",
    "../../Examene/Simulare-2024/exam.json",
    "../../Examene/Simulare-2023/exam.json",
    "../../Examene/Simulare-2022/exam.json",
    "../../Examene/Simulare-2021/exam.json",
    "../../Examene/Simulare-2019/exam.json",
    "../../Examene/Simulare-2018/exam.json",
    "../../Examene/Simulare-2017/exam.json"
];


// ==================================================
// CATEGORIA SELECTATĂ
// ==================================================

const category = document.body.dataset.category;

console.log("Categoria selectată:", category);


// ==================================================
// MODIFICAT: după câte greșeli apare butonul
// „Afișează răspunsul corect”
// ==================================================

const GRESELI_PANA_LA_RASPUNS = 2;


// ==================================================
// ÎNCĂRCĂM TOATE JSON-URILE
// ==================================================

Promise.all(

    examene.map(async path => {

        const response = await fetch(path);

        if (!response.ok) {
            throw new Error(
                `Nu s-a putut încărca ${path}: ${response.status}`
            );
        }

        const data = await response.json();

        return {
            data: data,
            basePath: new URL(
                "./",
                new URL(path, window.location.href)
            ).href
        };

    })

)

.then(async exameneData => {

    const analysisQuestions = [];


    // ==================================================
    // EXTRAGEM GRILELE DIN TOATE EXAMENELE
    // ==================================================

    exameneData.forEach(examen => {

        const examenData = examen.data;

        examenData.questions.forEach(questionData => {

            // Luăm doar categoria selectată

            if (questionData.category !== category) {
                return;
            }

            analysisQuestions.push({
                question: questionData,
                source: examenData.examTitle,
                correctAnswer: questionData.correctAnswer,
                basePath: examen.basePath
            });

        });

    });


    // ==================================================
    // ÎNCERCĂM SĂ ÎNCĂRCĂM exam.json DIN CAPITOL
    // ==================================================

    try {

        const response = await fetch("./exam.json");

        if (response.ok) {

            const capitolData = await response.json();

            capitolData.questions.forEach(questionData => {

                // Luăm doar categoria selectată

                if (questionData.category !== category) {
                    return;
                }

                analysisQuestions.push({
                    question: questionData,
                    source: capitolData.examTitle,
                    correctAnswer: questionData.correctAnswer,
                    basePath: new URL("./", window.location.href).href
                });

            });

        }

    }

    catch (error) {

        // Nu există exam.json în acest capitol.
        // Nu facem nimic și continuăm normal.

    }


    console.log("Număr total grile:", analysisQuestions.length);


    // ==================================================
    // RANDOMIZARE
    // ==================================================

    function shuffle(array) {

        for (let i = array.length - 1; i > 0; i--) {

            const j = Math.floor(Math.random() * (i + 1));

            [array[i], array[j]] = [array[j], array[i]];

        }

    }


    shuffle(analysisQuestions);


    // ==================================================
    // INDEX GRILĂ
    // ==================================================

    let currentQuestion = 0;


    // ==================================================
    // AFIȘARE GRILĂ
    // ==================================================

    function showQuestion(index) {

        questionsList.innerHTML = "";


        const questionData = analysisQuestions[index];

        const question = questionData.question;


        // ==================================================
        // EXISTĂ RĂSPUNSURI?
        // ==================================================

        const hasAnswers =
            Array.isArray(question.answers) &&
            question.answers.length > 0;


        // ==================================================
        // SOURCE
        // ==================================================

        const source = document.createElement("p");

        source.classList.add("question-source");

        source.textContent = questionData.source;

        questionsList.appendChild(source);


        // ==================================================
        // AUTOR
        // ==================================================

        if (question.author) {

            const author = document.createElement("p");

            author.classList.add("question-author");

            author.textContent = `Autor: ${question.author}`;

            questionsList.appendChild(author);

        }


        // ==================================================
        // QUESTION GROUP
        // ==================================================

        const questionGroup = document.createElement("div");

        questionGroup.classList.add("question-group");


        // ==================================================
        // CONTEXT
        // ==================================================

        if (question.context) {

            const context = document.createElement("div");

            context.classList.add("question-context");

            context.innerHTML = question.context;

            questionGroup.appendChild(context);

        }


        // ==================================================
        // QUESTION CARD
        // ==================================================

        const questionCard = document.createElement("div");

        questionCard.classList.add("question-card");

        questionCard.dataset.category = question.category;


        // ==================================================
        // QUESTION HEADER
        // ==================================================

        const questionHeader = document.createElement("div");

        questionHeader.classList.add("question-header");


        // NUMĂR

        const questionNumber = document.createElement("div");

        questionNumber.classList.add("question-number");

        questionNumber.textContent = question.questionNumber;


        // TEXT

        const questionText = document.createElement("p");

        questionText.classList.add("question-text");

        questionText.innerHTML = question.question;


        questionHeader.appendChild(questionNumber);

        questionHeader.appendChild(questionText);

        questionCard.appendChild(questionHeader);


        // ==================================================
        // MODIFICAT: rândul cu butonul „Afișează răspunsul corect”
        // (ascuns până la a doua greșeală)
        // ==================================================

        const revealRow = document.createElement("div");

        revealRow.classList.add("reveal-row");

        revealRow.hidden = true;


        const revealButton = document.createElement("button");

        revealButton.classList.add("reveal-button");

        revealButton.textContent = "Afișează răspunsul corect";

        revealRow.appendChild(revealButton);


        // ==================================================
        // ANSWERS (doar dacă există)
        // ==================================================

        if (hasAnswers) {

            // DIVIDER

            const divider = document.createElement("div");

            divider.classList.add("question-divider");

            questionCard.appendChild(divider);


            const answers = document.createElement("div");

            answers.classList.add("answers");


            question.answers.forEach(answerData => {

                const answerOption = document.createElement("div");

                answerOption.classList.add("answer-option");

                answerOption.dataset.answer = answerData.answer;


                const answerLetter = document.createElement("div");

                answerLetter.classList.add("answer-letter");

                answerLetter.textContent = answerData.answer;


                const answerText = document.createElement("p");

                answerText.classList.add("answer-text");

                answerText.innerHTML = answerData.text;


                answerOption.appendChild(answerLetter);

                answerOption.appendChild(answerText);

                answers.appendChild(answerOption);

            });


            questionCard.appendChild(answers);

            questionCard.appendChild(revealRow);

        }


        questionGroup.appendChild(questionCard);

        questionsList.appendChild(questionGroup);


        // ==================================================
        // BUTOANE
        // ==================================================

        const buttonsContainer = document.createElement("div");

        buttonsContainer.classList.add("question-buttons");


        const previousButton = document.createElement("button");

        previousButton.textContent = "← Grila anterioară";

        previousButton.classList.add("previous-button");


        const checkButton = document.createElement("button");

        checkButton.textContent = "Verifică răspunsul";

        checkButton.classList.add("check-button");


        const hintButton = document.createElement("button");

        hintButton.textContent = "💡 Indicație de rezolvare";

        hintButton.classList.add("hint-button");


        const skipButton = document.createElement("button");

        skipButton.textContent = "Grila următoare →";

        skipButton.classList.add("skip-button");


        buttonsContainer.appendChild(previousButton);

        // Butonul "Verifică răspunsul" există doar dacă există răspunsuri
        if (hasAnswers) {
            buttonsContainer.appendChild(checkButton);
        }

        if (question.hint) {
            buttonsContainer.appendChild(hintButton);
        }

        buttonsContainer.appendChild(skipButton);

        questionsList.appendChild(buttonsContainer);


        // ==================================================
        // SELECTARE / DESELECTARE + VERIFICARE
        // (doar dacă există răspunsuri)
        // ==================================================

        if (hasAnswers) {

            const answerOptions =
                questionCard.querySelectorAll(".answer-option");


            // MODIFICAT: starea grilei curente
            // (se resetează la fiecare afișare a unei grile)

            let wrongCount = 0;        // câte răspunsuri greșite a verificat
            let solved = false;        // a verificat răspunsul corect
            let revealed = false;      // a apăsat „Afișează răspunsul corect”
            let checkedAnswer = null;  // ultima variantă verificată


            function clearLetters(classes) {

                answerOptions.forEach(opt => {

                    opt.querySelector(".answer-letter")
                        .classList.remove(...classes);

                });

            }


            function getLetter(answer) {

                const option = Array.from(answerOptions).find(
                    opt => opt.dataset.answer === answer
                );

                return option
                    ? option.querySelector(".answer-letter")
                    : null;

            }


            // Butonul apare după 2 greșeli (numărate de la ultima afișare a
            // răspunsului), cât timp grila nu e rezolvată

            function updateReveal() {

                revealRow.hidden = !(
                    wrongCount >= GRESELI_PANA_LA_RASPUNS &&
                    !solved &&
                    !revealed
                );

            }


            answerOptions.forEach(option => {

                option.addEventListener("click", () => {

                    const letter = option.querySelector(".answer-letter");

                    const wasSelected =
                        questionCard.dataset.selected ===
                        option.dataset.answer;


                    clearLetters([
                        "selected",
                        "correct",
                        "wrong",
                        "correct-unselected"
                    ]);


                    // Selecția s-a schimbat: se poate verifica din nou

                    checkedAnswer = null;
                    solved = false;
                    revealed = false;


                    if (wasSelected) {

                        delete questionCard.dataset.selected;

                    }

                    else {

                        letter.classList.add("selected");

                        questionCard.dataset.selected =
                            option.dataset.answer;

                    }

                    updateReveal();

                });

            });


            // ==================================================
            // VERIFICARE
            // MODIFICAT: o greșeală NU arată răspunsul corect
            // ==================================================

            checkButton.addEventListener("click", () => {

                const selectedAnswer = questionCard.dataset.selected;

                if (!selectedAnswer) {
                    return;
                }

                // Aceeași variantă verificată de două ori nu se numără

                if (selectedAnswer === checkedAnswer) {
                    return;
                }

                checkedAnswer = selectedAnswer;

                questionCard.classList.remove("unanswered");


                const correctAnswer = questionData.correctAnswer;

                clearLetters([
                    "correct",
                    "wrong",
                    "correct-unselected"
                ]);

                revealed = false;


                const selectedLetter = getLetter(selectedAnswer);


                if (selectedAnswer === correctAnswer) {

                    selectedLetter.classList.add("correct");

                    solved = true;

                }

                else {

                    selectedLetter.classList.add("wrong");

                    wrongCount++;

                    solved = false;

                }

                updateReveal();

            });


            // ==================================================
            // AFIȘEAZĂ RĂSPUNSUL CORECT (după 2 greșeli)
            // ==================================================

            revealButton.addEventListener("click", () => {

                const correctLetter = getLetter(questionData.correctAnswer);

                if (correctLetter) {

                    correctLetter.classList.remove("selected", "wrong");

                    correctLetter.classList.add("correct-unselected");

                }

                revealed = true;

                // MODIFICAT: după ce a văzut răspunsul, contorul se
                // resetează; butonul revine doar după încă 2 greșeli

                wrongCount = 0;

                updateReveal();

            });

        }


        // ==================================================
        // URMĂTOAREA GRILĂ
        // ==================================================

        skipButton.addEventListener("click", () => {

            currentQuestion++;

            if (currentQuestion >= analysisQuestions.length) {

                currentQuestion = 0;

            }

            showQuestion(currentQuestion);

        });


        // ==================================================
        // INDICAȚIE
        // MODIFICAT: cardul de indicație se adaugă ÎN card
        // (în .question-group), nu după butoane
        // ==================================================

        hintButton.addEventListener("click", () => {

            let hintCard = questionsList.querySelector(".hint-card");

            // Dacă există deja
            if (hintCard) {

                hintCard.classList.toggle("show");

                if (hintCard.classList.contains("show")) {

                    hintButton.textContent = "✕ Închide indicația";

                    hintCard.scrollIntoView({
                        behavior: "smooth",
                        block: "center"
                    });

                } else {

                    hintButton.textContent = "💡 Indicație de rezolvare";

                    questionCard.scrollIntoView({
                        behavior: "smooth",
                        block: "center"
                    });

                }

                return;
            }


            // Creăm hint-card
            hintCard = document.createElement("div");

            hintCard.classList.add("hint-card");

            hintCard.innerHTML = `
                <div class="hint-title">
                    💡 Indicație
                </div>

                <div class="hint-text">
                    ${question.hint}
                </div>
            `;

            questionGroup.appendChild(hintCard);

            typesetMath(hintCard);

            hintCard.classList.add("show");

            // Schimbăm butonul
            hintButton.textContent = "✕ Închide indicația";

            hintCard.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });

        });


        // ==================================================
        // GRILA ANTERIOARĂ
        // ==================================================

        previousButton.addEventListener("click", () => {

            currentQuestion--;

            if (currentQuestion < 0) {

                currentQuestion = analysisQuestions.length - 1;

            }

            showQuestion(currentQuestion);

        });


        // ==================================================
        // MATHJAX
        // ==================================================

        typesetMath(questionGroup);

    }


    // ==================================================
    // AȘTEPTĂM MATHJAX
    // ==================================================

    async function typesetMath(element) {

        while (
            typeof MathJax === "undefined" ||
            typeof MathJax.typesetPromise !== "function"
        ) {

            await new Promise(resolve => setTimeout(resolve, 50));

        }

        await MathJax.typesetPromise([element]);

    }


    // ==================================================
    // PORNIM CU PRIMA GRILĂ
    // ==================================================

    if (analysisQuestions.length > 0) {

        showQuestion(0);

    }

    else {

        questionsList.innerHTML =
            "<p>Nu există grile pentru acest capitol.</p>";

    }

})

.catch(error => {

    console.error("EROARE LA ÎNCĂRCAREA GRILELOR:", error);

});
