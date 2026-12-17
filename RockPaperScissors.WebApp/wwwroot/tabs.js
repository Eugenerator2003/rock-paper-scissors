const gameButton = document.getElementById("gameButton");
const gameTab = document.getElementById("gameTab");
const settingsButton = document.getElementById("settingsButton");
const settingsTab = document.getElementById("settingsTab");

const activeClassName = "active";
const displayNoneClassName = "d-none";

function changeToActive(button, tab) {
    if (!button.classList.contains(activeClassName)) {
        button.classList.add(activeClassName);
        tab.classList.remove(displayNoneClassName);
    }
}

function changeToInactive(button, tab) {
    if (button.classList.contains(activeClassName)) {
        button.classList.remove(activeClassName);
        tab.classList.add(displayNoneClassName);
    }
}

gameButton.addEventListener("click", () => {
    changeToActive(gameButton, gameTab);
    changeToInactive(settingsButton, settingsTab);
});

settingsButton.addEventListener("click", () => {
    changeToActive(settingsButton, settingsTab);
    changeToInactive(gameButton, gameTab);
});