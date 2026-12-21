console.log("auth.js merge");
const profileMenu = document.querySelector(".profile-menu");
const profileButton = document.querySelector(".profile-button");
const profileDropdown = document.querySelector(".profile-dropdown");
const usernameElement = document.querySelector(".username");
const logoutButton = document.getElementById("logout-button");

async function loadUser() {
    try {
        const response = await fetch("http://127.0.0.1:3000/me", {
            credentials: "include"
        });

        const data = await response.json();

        if (data.success) {
            usernameElement.textContent = data.user.username;
            profileMenu.style.display = "flex";

            document.querySelectorAll(
                '.nav .header-button[href="login.html"], .nav .header-button[href="register.html"]'
            ).forEach(button => {
                button.style.display = "none";
            });
        }

    } catch (error) {
        console.error(error);
    }
}

profileMenu.addEventListener("click", (event) => {
    if (
        event.target.closest(".username") ||
        event.target.closest(".profile-button")
    ) {
        profileDropdown.classList.toggle("show");
    }
});

document.addEventListener("click", (event) => {
    if (!profileMenu.contains(event.target)) {
        profileDropdown.classList.remove("show");
    }
});

logoutButton.addEventListener("click", async () => {
    try {
        const response = await fetch("http://127.0.0.1:3000/logout", {
            method: "POST",
            credentials: "include"
        });

        const data = await response.json();

        if (data.success) {
            window.location.reload();
        } else {
            alert(data.error);
        }

    } catch (error) {
        console.error(error);
        alert("Nu s-a putut realiza deconectarea.");
    }
});

function showPopup(title, text) {
    const popup = document.getElementById("popup-message");

    popup.querySelector(".popup-title").textContent = title;
    popup.querySelector(".popup-text").textContent = text;

    popup.classList.add("show");

    setTimeout(() => {
        popup.classList.remove("show");
    }, 3000);
}

loadUser();

const loginMessage = sessionStorage.getItem("loginMessage");

if (loginMessage) {
    showPopup("Autentificare reușită", loginMessage);

    sessionStorage.removeItem("loginMessage");
}

const registerMessage = sessionStorage.getItem("registerMessage");

if (registerMessage) {
    showPopup("Cont creat cu succes!", registerMessage);
    sessionStorage.removeItem("registerMessage");
}
