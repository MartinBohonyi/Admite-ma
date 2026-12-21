const registerForm = document.getElementById("register-form");

const emailInput = document.getElementById("email");
const usernameInput = document.getElementById("username");
const passwordInput = document.getElementById("password");
const confirmPasswordInput = document.getElementById("confirm-password");

const emailError = document.getElementById("email-error");
const usernameError = document.getElementById("username-error");
const passwordError = document.getElementById("password-error");
const confirmPasswordError = document.getElementById("confirm-password-error");


emailInput.addEventListener("input", () => {
    if (emailInput.value.trim() !== "") {
        emailInput.classList.remove("input-error");
        emailError.textContent = "";
    }
});

usernameInput.addEventListener("input", () => {
    if (usernameInput.value.trim() !== "") {
        usernameInput.classList.remove("input-error");
        usernameError.textContent = "";
    }
});

passwordInput.addEventListener("input", () => {
    if (passwordInput.value.trim() !== "") {
        passwordInput.classList.remove("input-error");
        passwordError.textContent = "";
    }
});

confirmPasswordInput.addEventListener("input", () => {
    if (confirmPasswordInput.value.trim() !== "") {
        confirmPasswordInput.classList.remove("input-error");
        confirmPasswordError.textContent = "";
    }
});


registerForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    emailInput.classList.remove("input-error");
    usernameInput.classList.remove("input-error");
    passwordInput.classList.remove("input-error");
    confirmPasswordInput.classList.remove("input-error");

    emailError.textContent = "";
    usernameError.textContent = "";
    passwordError.textContent = "";
    confirmPasswordError.textContent = "";

    let valid = true;

    if (emailInput.value.trim() === "") {
        emailInput.classList.add("input-error");
        emailError.textContent = "Introdu adresa de email.";
        valid = false;
    }

    if (usernameInput.value.trim() === "") {
        usernameInput.classList.add("input-error");
        usernameError.textContent = "Introdu un username.";
        valid = false;
    }

    if (passwordInput.value.trim() === "") {
        passwordInput.classList.add("input-error");
        passwordError.textContent = "Introdu o parolă.";
        valid = false;
    }

    if (confirmPasswordInput.value.trim() === "") {
        confirmPasswordInput.classList.add("input-error");
        confirmPasswordError.textContent = "Confirmă parola.";
        valid = false;
    }

    if (!valid) {
        showPopup(
            "Câmpuri incomplete",
            "Completează toate câmpurile."
        );

        return;
    }

    if (passwordInput.value !== confirmPasswordInput.value) {
        confirmPasswordInput.classList.add("input-error");
        confirmPasswordError.textContent = "Parolele nu coincid.";

        showPopup(
            "Parole diferite",
            "Cele două parole trebuie să fie identice."
        );

        return;
    }

    const email = emailInput.value.trim();
    const username = usernameInput.value.trim();
    const password = passwordInput.value;

    try {
        const response = await fetch("http://127.0.0.1:3000/register", {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                email,
                username,
                password
            })
        });

        const data = await response.json();

        console.log(data);

        if (data.success) {
            sessionStorage.setItem(
                "registerMessage",
                "Contul tău a fost creat cu succes."
            );

            window.location.href = "index.html";
        } else {
            showPopup(
                "Înregistrare eșuată",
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