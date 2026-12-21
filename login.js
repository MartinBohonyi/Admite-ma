const loginForm = document.getElementById("login-form");

const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");

const emailError = document.getElementById("email-error");
const passwordError = document.getElementById("password-error");

emailInput.addEventListener("input", () => {
    if (emailInput.value.trim() !== "") {
        emailInput.classList.remove("input-error");
    }
});

passwordInput.addEventListener("input", () => {
    if (passwordInput.value.trim() !== "") {
        passwordInput.classList.remove("input-error");
    }
});

loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    emailInput.classList.remove("input-error");
    passwordInput.classList.remove("input-error");

    let valid = true;

    if (emailInput.value.trim() === "") {
        emailInput.classList.add("input-error");
        emailError.textContent = "Introdu adresa de email.";
        valid = false;
    }

    if (passwordInput.value.trim() === "") {
        passwordInput.classList.add("input-error");
        passwordError.textContent = "Introdu parola.";
        valid = false;
    }

    if (!valid) {
        showPopup(
            "Câmpuri incomplete",
            "Completează toate câmpurile."
        );

        return;
    }

    const email = emailInput.value.trim();
    const password = passwordInput.value;

    try {
        const response = await fetch("http://127.0.0.1:3000/login", {
            method: "POST",
            credentials: "include",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                email,
                password
            })
        });

        const data = await response.json();

        if (data.success) {

            sessionStorage.setItem(
                "loginMessage",
                `Bine ai revenit, ${data.user.username}!`
            );

            window.location.href = "index.html";

        } else {

            showPopup(
                "Autentificare eșuată",
                data.error
            );
        }

    } catch (error) {

        console.error(error);

        showPopup(
            "Eroare",
            "Nu s-a putut contacta serverul."
        );
    }
});