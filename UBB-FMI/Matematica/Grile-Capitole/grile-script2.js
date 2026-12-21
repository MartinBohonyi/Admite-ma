// ==================================================
// EXAMENE JSON
// ==================================================

const examene = [
    "../../Examene/Admitere-2026(iulie)/exam.json",
    "../../Examene/Concurs-2026/exam.json",
    "../../Examene/Admitere-2025(septembrie)/exam.json",
    "../../Examene/Admitere-2025(iulie)/exam.json",
    "../../Examene/Concurs-2025/exam.json",
    "../../Examene/Admitere-2024(septembrie)/exam.json",
    "../../Examene/Admitere-2024(iulie)/exam.json",
    "../../Examene/Concurs-2024/exam.json",
    "../../Examene/Admitere-2023(septembrie)/exam.json",
    "../../Examene/Admitere-2023(iulie)/exam.json",
    "../../Examene/Concurs-2023/exam.json",
    "../../Examene/Admitere-2022(septembrie)/exam.json",
    "../../Examene/Admitere-2022(iulie)/exam.json",
    "../../Examene/Concurs-2022/exam.json",
    "../../Examene/Admitere-2021(septembrie)/exam.json",
    "../../Examene/Admitere-2021(iulie)/exam.json",
    "../../Examene/Concurs-2021/exam.json",
];

// ==================================================
// CATEGORIA SELECTATĂ
// ==================================================

const category =
    document.body.dataset.category;

console.log("Categoria selectată:", category);


// ==================================================
// DUPĂ CÂTE ÎNCERCĂRI APARE BUTONUL
// „Afișează răspunsul corect”
// ==================================================

const INCERCARI_PANA_LA_RASPUNS = 2;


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

                correctAnswer:
                    questionData.correctAnswer,

                basePath: examen.basePath

            });

        });

    });


    // ==================================================
    // ÎNCERCĂM SĂ ÎNCĂRCĂM exam.json DIN CAPITOL
    // ==================================================

    try {

        const response =
            await fetch("./exam.json");


        if (response.ok) {

            const capitolData =
                await response.json();


            capitolData.questions.forEach(questionData => {

                // Luăm doar categoria selectată

                if (questionData.category !== category) {
                    return;
                }


                analysisQuestions.push({

                    question: questionData,

                    source:
                        capitolData.examTitle,

                    correctAnswer:
                        questionData.correctAnswer,

                    basePath:
                        new URL(
                            "./",
                            window.location.href
                        ).href

                });

            });

        }

    }

    catch (error) {

        // Nu există exam.json în acest capitol.
        // Nu facem nimic și continuăm normal.

    }


    console.log(
        "Număr total grile:",
        analysisQuestions.length
    );


    // ==================================================
    // RANDOMIZARE
    // ==================================================

    function shuffle(array) {

        for (
            let i = array.length - 1;
            i > 0;
            i--
        ) {

            const j =
                Math.floor(
                    Math.random() * (i + 1)
                );

            [array[i], array[j]] =
                [array[j], array[i]];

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

        // Grila nouă se construiește ascuns, lângă cea veche.
        // Le schimbăm abia când e gata (vezi showWhenReady)

        const page = document.createElement("div");

        page.classList.add("in-pregatire");

        questionsList.appendChild(page);


        const questionData =
            analysisQuestions[index];


        const question =
            questionData.question;


        // ==================================================
        // SOURCE
        // ==================================================

        const source =
            document.createElement("p");

        source.classList.add(
            "question-source"
        );

        source.textContent =
            questionData.source;


        page.appendChild(source);

        if (question.author) {

            const author =
                document.createElement("p");

            author.classList.add(
                "question-author"
            );

            author.textContent =
                `Autor: ${question.author}`;

            page.appendChild(author);

        }


        // ==================================================
        // QUESTION GROUP
        // ==================================================

        const questionGroup =
            document.createElement("div");

        questionGroup.classList.add(
            "question-group"
        );


        // ==================================================
        // CONTEXT
        // ==================================================

        if (question.chapterContext) {

            const context =
                document.createElement("div");

            context.classList.add(
                "question-context"
            );

            context.innerHTML =
                question.chapterContext;

            questionGroup.appendChild(context);

        }
        else if(question.context) {
             const context =
                document.createElement("div");

            context.classList.add(
                "question-context"
            );

            context.innerHTML =
                question.context;

            questionGroup.appendChild(context);
        }


        // ==================================================
        // QUESTION CARD
        // ==================================================

        const questionCard =
            document.createElement("div");

        questionCard.classList.add(
            "question-card"
        );

        questionCard.dataset.category =
            question.category;


        // ==================================================
        // QUESTION HEADER
        // ==================================================

        const questionHeader =
            document.createElement("div");

        questionHeader.classList.add(
            "question-header"
        );


        // NUMĂR

        const questionNumber =
            document.createElement("div");

        questionNumber.classList.add(
            "question-number"
        );

        questionNumber.textContent =
            question.questionNumber;


        // TEXT

        const questionText =
            document.createElement("p");

        questionText.classList.add(
            "question-text"
        );

        questionText.innerHTML =
            question.question;


        questionHeader.appendChild(
            questionNumber
        );

        questionHeader.appendChild(
            questionText
        );


        questionCard.appendChild(
            questionHeader
        );


        // ==================================================
        // DIVIDER
        // ==================================================

        const divider =
            document.createElement("div");

        divider.classList.add(
            "question-divider"
        );

        questionCard.appendChild(
            divider
        );


        // ==================================================
        // ANSWERS
        // ==================================================

        const answers =
            document.createElement("div");

        answers.classList.add(
            "answers"
        );


        question.answers.forEach(answerData => {

            const answerOption =
                document.createElement("div");

            answerOption.classList.add(
                "answer-option"
            );

            answerOption.dataset.answer =
                answerData.answer;


            const answerLetter =
                document.createElement("div");

            answerLetter.classList.add(
                "answer-letter"
            );

            answerLetter.textContent =
                answerData.answer;


           const answerText =
    document.createElement("p");

        answerText.classList.add(
            "answer-text"
        );

        if (answerData.image) {

            const answerImage =
                document.createElement("img");

            answerImage.src =
                "../../Examene/" + answerData.image;

            answerImage.alt =
                "Varianta " + answerData.answer;

            answerImage.classList.add(
                "answer-image"
            );

            answerText.appendChild(
                answerImage
            );

        } else {

            answerText.innerHTML =
                answerData.text;

        }

        answerOption.appendChild(
            answerLetter
        );

        answerOption.appendChild(
            answerText
        );

            answers.appendChild(
                answerOption
            );

        });


        questionCard.appendChild(
            answers
        );


        // ==================================================
        // MESAJ + „AFIȘEAZĂ RĂSPUNSUL CORECT”
        // ==================================================

        const feedback = document.createElement("div");

        feedback.classList.add("feedback");

        feedback.hidden = true;


        const feedbackText = document.createElement("p");

        feedbackText.setAttribute("role", "status");


        const revealButton = document.createElement("button");

        revealButton.classList.add("reveal-button");

        revealButton.textContent = "Afișează răspunsul corect";


        feedback.append(feedbackText, revealButton);

        questionCard.appendChild(feedback);


        questionGroup.appendChild(
            questionCard
        );


        page.appendChild(
            questionGroup
        );


        // ==================================================
        // BUTOANE
        // ==================================================

        const buttonsContainer =
            document.createElement("div");

        buttonsContainer.classList.add(
            "question-buttons"
        );


        const previousButton =
            document.createElement("button");

        previousButton.textContent =
            "← Grila anterioară";

        previousButton.classList.add(
            "previous-button"
        );


        const checkButton =
            document.createElement("button");

        checkButton.textContent =
            "Verifică răspunsul";

        checkButton.classList.add(
            "check-button"
        );


        const skipButton =
            document.createElement("button");

        skipButton.textContent =
            "Grila următoare →";

        skipButton.classList.add(
            "skip-button"
        );


        buttonsContainer.appendChild(
            previousButton
        );

        buttonsContainer.appendChild(
            checkButton
        );

        buttonsContainer.appendChild(
            skipButton
        );


        page.appendChild(
            buttonsContainer
        );


        // ==================================================
// SELECTARE / DESELECTARE
// ==================================================

const answerOptions =
    questionCard.querySelectorAll(
        ".answer-option"
    );


// Starea grilei curente (o ia de la capăt când grila e afișată din nou)

let attempts = 0;         // încercări greșite sau incomplete
let lastChecked = "";     // ultima combinație verificată
let canReveal = false;    // se poate afișa răspunsul corect?
let locked = false;       // răspunsul corect a fost afișat


// „Verifică răspunsul” se poate apăsa doar dacă e bifat ceva
// (sau când a devenit „Încearcă din nou”)

function updateCheckButton() {

    checkButton.textContent =
        locked ? "Încearcă din nou" : "Verifică răspunsul";

    checkButton.disabled =
        !locked &&
        !questionCard.querySelector(".answer-letter.selected");

}

updateCheckButton();


function showFeedback(text, extraClass = "") {

    feedbackText.textContent = text;

    feedbackText.className = `feedback-text ${extraClass}`;

    feedbackText.hidden = !text;

    revealButton.hidden = !canReveal;

    feedback.hidden = !text && !canReveal;

}


answerOptions.forEach(option => {

    option.addEventListener(
        "click",
        () => {

            if (locked) {
                return;
            }


            // ------------------------------------------
            // SELECTARE / DESELECTARE
            // Doar varianta apăsată își pierde culoarea;
            // celelalte rămân colorate până la verificare
            // ------------------------------------------

            const letter =
                option.querySelector(".answer-letter");

            letter.classList.remove("correct", "wrong");

            letter.classList.toggle("selected");

            updateCheckButton();


            // Mesajul vechi nu mai e valabil

            showFeedback("");

        }
    );

});


        // ==================================================
        // VERIFICARE
        // ==================================================

        checkButton.addEventListener(
            "click",
            () => {

                // ------------------------------------------
                // „ÎNCEARCĂ DIN NOU”: grila o ia de la capăt
                // ------------------------------------------

                if (locked) {

                    answerOptions.forEach(option => {

                        option.querySelector(".answer-letter")
                            .classList.remove(
                                "selected",
                                "correct",
                                "wrong",
                                "correct-unselected"
                            );

                    });

                    locked = false;
                    lastChecked = "";

                    questionCard.classList.remove("blocat");

                    updateCheckButton();

                    return;

                }


                const correctAnswers =
                    questionData.correctAnswer;


                // ------------------------------------------
                // LUĂM RĂSPUNSURILE SELECTATE
                // ------------------------------------------

                const selectedAnswers = [];


                answerOptions.forEach(option => {

                    const letter =
                        option.querySelector(
                            ".answer-letter"
                        );


                    if (
                        letter.classList.contains(
                            "selected"
                        )
                    ) {

                        selectedAnswers.push(
                            option.dataset.answer
                        );

                    }

                });


                // ------------------------------------------
                // NICIUN RĂSPUNS
                // ------------------------------------------

                if (
                    selectedAnswers.length === 0
                ) {


                    return;

                }


                questionCard.classList.remove(
                    "unanswered"
                );


                // ------------------------------------------
                // ȘTERGEM REZULTATUL PRECEDENT
                // ------------------------------------------

                answerOptions.forEach(option => {

                    const letter =
                        option.querySelector(
                            ".answer-letter"
                        );

                    letter.classList.remove(
                        "correct"
                    );

                    letter.classList.remove(
                        "wrong"
                    );

                    letter.classList.remove(
                        "correct-unselected"
                    );

                });


                // ------------------------------------------
                // COLORĂM DOAR VARIANTELE BIFATE
                // (răspunsul corect nu se arată încă)
                // ------------------------------------------

                answerOptions.forEach(option => {

                    const letter =
                        option.querySelector(".answer-letter");

                    if (!letter.classList.contains("selected")) {
                        return;
                    }

                    letter.classList.add(
                        correctAnswers.includes(option.dataset.answer)
                            ? "correct"
                            : "wrong"
                    );

                });


                // ------------------------------------------
                // MESAJUL
                // ------------------------------------------

                const goodCount =
                    selectedAnswers.filter(
                        answer => correctAnswers.includes(answer)
                    ).length;

                const complete =
                    goodCount === selectedAnswers.length &&
                    goodCount === correctAnswers.length;


                // Aceeași combinație verificată de două ori
                // se numără o singură dată

                const combination = selectedAnswers.join("");

                if (!complete && combination !== lastChecked) {
                    attempts++;
                }

                lastChecked = combination;

                canReveal =
                    !complete &&
                    attempts >= INCERCARI_PANA_LA_RASPUNS;


                if (complete) {
                    showFeedback("Corect!", "bine");
                }
                else if (goodCount > 0) {
                    showFeedback("Parțial corect!", "partial");
                }
                else {
                    showFeedback("Greșit!", "rau");
                }

            }
        );


        // ==================================================
        // AFIȘEAZĂ RĂSPUNSUL CORECT
        // ==================================================

        revealButton.addEventListener("click", () => {

            answerOptions.forEach(option => {

                const letter = option.querySelector(".answer-letter");

                const isCorrect =
                    questionData.correctAnswer.includes(option.dataset.answer);

                const isSelected = letter.classList.contains("selected");

                letter.classList.toggle("correct", isCorrect && isSelected);
                letter.classList.toggle("wrong", !isCorrect && isSelected);
                letter.classList.toggle("correct-unselected", isCorrect && !isSelected);

            });

            // Grila se blochează până la „Încearcă din nou”

            attempts = 0;
            canReveal = false;
            locked = true;

            questionCard.classList.add("blocat");

            updateCheckButton();

            showFeedback("");

        });


        // ==================================================
        // URMĂTOAREA GRILĂ
        // ==================================================

        skipButton.addEventListener(
            "click",
            () => {

                currentQuestion++;


                if (
                    currentQuestion >=
                    analysisQuestions.length
                ) {

                    currentQuestion = 0;

                }


                showQuestion(
                    currentQuestion
                );

            }
        );


        // ==================================================
        // GRILA ANTERIOARĂ
        // ==================================================

        previousButton.addEventListener(
            "click",
            () => {

                currentQuestion--;


                if (
                    currentQuestion < 0
                ) {

                    currentQuestion =
                        analysisQuestions.length - 1;

                }


                showQuestion(
                    currentQuestion
                );

            }
        );


        // ==================================================
        // MATHJAX
        // ==================================================

        showWhenReady(page, typesetMath(questionGroup));

    }


    // ==================================================
    // SCHIMBĂM GRILA CÂND E GATA
    // Așteptăm formulele și imaginile, ca să nu se vadă cum
    // se încarcă. Dacă durează prea mult, o arătăm oricum:
    // după 6 secunde prima grilă (până atunci scrie „Se încarcă
    // grilele…”), după 2 secunde celelalte.
    // ==================================================

    async function showWhenReady(page, mathReady) {

        const imagesReady =
            [...page.querySelectorAll("img")].map(
                image => image.decode().catch(() => {})
            );

        const isFirst = questionsList.querySelector(".mesaj") !== null;

        await Promise.race([
            Promise.all([mathReady, document.fonts.ready, ...imagesReady]),
            new Promise(resolve => setTimeout(resolve, isFirst ? 6000 : 2000))
        ]);

        // Între timp s-a apăsat din nou: rămâne doar ultima grilă

        if (page !== questionsList.lastElementChild) {
            page.remove();
            return;
        }

        page.classList.remove("in-pregatire");

        questionsList.replaceChildren(page);

    }


    // ==================================================
    // AȘTEPTĂM MATHJAX
    // ==================================================

    async function typesetMath(element) {

        while (
            typeof MathJax === "undefined" ||
            typeof MathJax.typesetPromise !== "function"
        ) {

            await new Promise(
                resolve =>
                    setTimeout(resolve, 50)
            );

        }


        await MathJax.typesetPromise([
            element
        ]);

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

    console.error(
        "EROARE LA ÎNCĂRCAREA GRILELOR:",
        error
    );

    questionsList.innerHTML =
        "<p class=\"mesaj\">Grilele nu s-au putut încărca. Reîncarcă pagina.</p>";

});