// ==================================================
// ÎNCARCĂ EXAMENUL ȘI CREEAZĂ GRILELE
// Examenul vine din adresă: exam.html?exam=Admitere-2025(iulie)
// ==================================================

const params = new URLSearchParams(window.location.search);

// Acceptăm doar un nume de examen: litere, cifre, „-” și paranteze.
// Altfel, cineva ar putea trimite un link care încarcă aici un
// fișier de pe alt site.

const examName = params.get("exam") ?? "";
const exam = /^[\w()-]+$/.test(examName) ? examName : null;

const questionsList = document.querySelector(".questions-list");
const loadingText = document.querySelector(".mesaj");


// Creează un element cu o clasă și, dacă e cazul, cu un conținut

function createElement(tag, className, html = "") {

    const element = document.createElement(tag);

    element.className = className;
    element.innerHTML = html;

    return element;

}


// ==================================================
// O GRILĂ
// ==================================================

function createQuestionCard(questionData) {

    const questionCard = createElement("div", "question-card");

    questionCard.dataset.category = questionData.category;


    // Numărul: „20a.” devine „20a”

    const number = String(questionData.questionNumber).replace(/\.$/, "");

    questionCard.dataset.number = number;


    // ENUNȚUL COMUN MAI MULTOR GRILE

    const context = questionData.chapterContext || questionData.context;

    if (context) {

        questionCard.appendChild(
            createElement("div", "question-context", context)
        );

    }

    if (questionData.questionContextImage) {

        // În JSON, adresa e scrisă pentru paginile de capitole

        const contextImage = document.createElement("img");

        contextImage.src =
            questionData.questionContextImage.replace("../../Examene/", "");

        contextImage.alt = `Enunțul comun pentru întrebarea ${number}`;

        questionCard.appendChild(
            imageFrame(contextImage, "question-context-media")
        );

    }


    // NUMĂRUL ȘI ENUNȚUL (imagine la Informatică, text la Matematică)

    const questionHeader = createElement("div", "question-header");

    questionHeader.appendChild(
        createElement("div", "question-number", number)
    );

    if (questionData.questionImage) {

        const questionImage = document.createElement("img");

        questionImage.src = questionData.questionImage;
        questionImage.alt = `Întrebarea ${number}`;

        questionHeader.appendChild(imageFrame(questionImage));
        questionHeader.appendChild(createZoomButton(questionImage));

    }
    else {

        questionHeader.appendChild(
            createElement("p", "question-text", questionData.question)
        );

    }

    questionCard.appendChild(questionHeader);

    questionCard.appendChild(createElement("div", "question-divider"));


    // VARIANTELE

    const answers = createElement("div", "answers");

    questionData.answers.forEach(answerData => {

        const answerOption = createElement("div", "answer-option");

        answerOption.dataset.answer = answerData.answer;

        answerOption.appendChild(
            createElement("div", "answer-letter", answerData.answer)
        );

        answerOption.appendChild(
            createElement("p", "answer-text", answerData.text)
        );

        answers.appendChild(answerOption);

    });

    questionCard.appendChild(answers);

    return questionCard;

}


// ==================================================
// AȘTEPTĂM FORMULELE, FONTURILE ȘI PRIMA IMAGINE
// ==================================================

async function typesetMath(card) {

    while (
        typeof MathJax === "undefined" ||
        typeof MathJax.typesetPromise !== "function"
    ) {
        await new Promise(resolve => setTimeout(resolve, 50));
    }

    await MathJax.typesetPromise([card]);

    card.classList.remove("fara-formule");

}

// Prima grilă apare imediat; formulele celorlalte se pregătesc
// în fundal, una câte una. Dacă sari la o grilă care nu e gata,
// ea trece prima la rând.

async function typesetOtherCards() {

    let card;

    while (
        card =
            questionsList.querySelector(".fara-formule:not([hidden])") ??
            questionsList.querySelector(".fara-formule")
    ) {

        try {
            await typesetMath(card);
        } catch (error) {
            console.error("Formulă care nu s-a putut afișa:", error);
            card.classList.remove("fara-formule");
        }

        // Lăsăm pagina să răspundă la atingeri între două grile

        await new Promise(resolve => setTimeout(resolve, 0));

    }

}

function firstImagesReady() {

    const images = [...questionsList.firstElementChild.querySelectorAll("img")];

    return Promise.all(
        images.map(image => image.decode().catch(() => {}))
    );

}


// ==================================================
// PORNIRE
// ==================================================

(exam ? fetch(`${exam}/exam.json`) : Promise.reject(new Error("Examen necunoscut")))

    .then(response => {

        if (!response.ok) {
            throw new Error(`Nu s-a putut încărca ${exam}: ${response.status}`);
        }

        return response.json();

    })

    .then(async data => {

        document.querySelector(".exam-title").textContent = data.examTitle;

        document.title = `${data.examTitle} – ${document.title}`;

        data.questions.forEach(questionData => {
            const card = createQuestionCard(questionData);
            card.classList.add("fara-formule");
            questionsList.appendChild(card);
        });


        // Examenul apare când e gata; după 8 secunde îl arătăm oricum

        await Promise.race([
            Promise.all([
                typesetMath(questionsList.firstElementChild),
                document.fonts.ready,
                firstImagesReady()
            ]),
            new Promise(resolve => setTimeout(resolve, 8000))
        ]);

        initExam(data);

        loadingText.remove();

        questionsList.classList.remove("in-pregatire");

        typesetOtherCards();

    })

    .catch(error => {

        console.error("EROARE LA ÎNCĂRCAREA EXAMENULUI:", error);

        loadingText.textContent =
            "Examenul nu s-a putut încărca. Întoarce-te la lista de examene.";

    });
