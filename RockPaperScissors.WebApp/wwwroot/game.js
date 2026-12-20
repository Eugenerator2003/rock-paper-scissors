import { sha3_256 } from 'https://esm.sh/@noble/hashes/sha3.js';
import { bytesToHex } from 'https://esm.sh/@noble/hashes/utils.js';
import { Sortable } from 'https://cdn.jsdelivr.net/npm/sortablejs/+esm';
import { faker } from 'https://esm.sh/@faker-js/faker/locale/en';

const movesSelect = document.getElementById("movesSelect");
const playGameButton = document.getElementById("playGameButton");
const gameResultBlock = document.getElementById("gameResultBlock");
const computerMove = document.getElementById("computerMove");
const computerCheaterBlock = document.getElementById("computerCheaterBlock");
const computerFairPlayerBlock = document.getElementById("computerFairPlayerBlock");
const movesOrderList = document.getElementById("movesOrderList");
const addNewMoveButton = document.getElementById("addNewMoveButton");
const renameDialog = document.getElementById("renameDialog");
const moveNameInput = document.getElementById("moveNameInput");
const moveIdInput = document.getElementById("moveIdInput");
const renameButton = document.getElementById("renameButton");
const askAiButton = document.getElementById("askAiButton");
const closeAiButton = document.getElementById("closeAiButton")
const assistantDialog = document.getElementById("assistantDialog");
const questionInput = document.getElementById("questionInput");
const askButton = document.getElementById("askButton");
const answerBlock = document.getElementById("answerBlock");
const gameHmacBlock = document.getElementById("gameHmac");
const computedHmacBlock = document.getElementById("computedHmac");
const secretBlock = document.getElementById("secret");
const calculatorLink = document.getElementById("calculatorLink");

document.addEventListener("DOMContentLoaded", initMovesArray);
addNewMoveButton.addEventListener("click", generateNewMove);
playGameButton.addEventListener("click", playGame);
renameButton.addEventListener("click", updateMoveName);
askAiButton.addEventListener("click", showAskAiDialog);
closeAiButton.addEventListener("click", closeAskAiDialog);
askButton.addEventListener("click", askQuestionToAi);

let nextId = 1;
let moves = [];
let sessionGuid;
let hmac;

function initMovesArray() {
    addMove("Rock");
    addMove("Scissors");
    addMove("Paper");
    sendGameRules();
    Sortable.create(movesOrderList, {
        animation: 200,
        onUpdate: (evt) => {
            const [movedItem] = moves.splice(evt.oldIndex, 1);
            moves.splice(evt.newIndex, 0, movedItem);
            if (moves.length % 2 == 1) {
                sendGameRules();
            }
        }
    });
}

class Move {
    constructor(id, name) {
        this.id = id;
        this.name = name;
    }
}

function addMove(name) {
    let move = new Move(nextId, name);
    moves.push(move);
    addMoveToSelect(move);
    addMoveToOrderList(move);
    clearHmac();
    nextId++;
}

function addMoveToSelect(move) {
    let option = document.createElement("option");
    option.value = move.id;
    option.text = move.name;
    movesSelect.add(option, null)
}

function addMoveToOrderList(move) {
    let block = createListBlock(move);
    appendNameBlock(block, move);
    appendControlBlock(block, move);
    movesOrderList.appendChild(block);
}

function createListBlock(move) {
    let listBlock = document.createElement("div");
    listBlock.className = "move-block d-flex justify-content-between"
    listBlock.setAttribute("move-id", move.id);
    return listBlock;
}

function appendNameBlock(listBlock, move) {
    let div = document.createElement("div");
    div.textContent = move.name;
    listBlock.appendChild(div);
}

function appendControlBlock(listBlock, move) {
    let div = document.createElement("div");
    div.className = "d-flex gap-2";
    appendRenameButton(div, move);
    appendDeleteButton(div, move);
    listBlock.appendChild(div);
}

function appendRenameButton(div, move) {
    let button = document.createElement("button");
    button.textContent = "Rename";
    button.className = "btn btn-primary";
    button.addEventListener("click", () => {
        renameMove(move.id);
    });
    div.appendChild(button);
}

function appendDeleteButton(div, move) {
    let button = document.createElement("button");
    button.textContent = "X";
    button.className = "btn btn-danger";
    button.addEventListener("click", () => {
        removeMove(move.id);
    });
    div.appendChild(button);
}

function removeMove(id) {
    if (moves.length > 3) {
        moves = moves.filter(x => x.id != id);
        removeMoveFromSelect(id);
        removeMoveFromOrderBlock(id);
        if (moves.length % 2 != 0) {
            sendGameRules();
        }
    }
    else {
        window.alert("Moves count must be greater or equal to 3.");
    }
}

function removeMoveFromSelect(id) {
    for (let o of movesSelect.options) {
        if (o.value == id) {
            movesSelect.removeChild(o);
            break;
        }
    }
}

function removeMoveFromOrderBlock(id) {
    for (let b of movesOrderList.children) {
        if (b.attributes.getNamedItem("move-id").value == id) {
            movesOrderList.removeChild(b);
            break;
        }
    }
}

function generateNewMove() {
    addMove(faker.person.firstName());
}

function renameMove(id) {
    let move = moves.filter(x => x.id == id)[0];
    if (move) {
        moveIdInput.value = id;
        moveNameInput.value = move.name;
        renameDialog.showModal();
    }
}

function updateMoveName() {
    let move = moves.find(x => x.id == moveIdInput.value)
    if (!move) {
        return;
    }
    let name = moveNameInput.value;
    if (name.length < 3) {
        window.alert("Entered move title is too short.");
        return;
    }
    if (moves.some(x => x.id != move.id && x.name == name)) {
        window.alert("Entered move title is not unique.");
        return;
    }
    move.name = name;
    updateOption(move);
    updateOrderListBlock(move);
    sendGameRules();
    clearHmac();
    renameDialog.close();
}

function updateOption(move) {
    for (let o of movesSelect.options) {
        if (o.value == move.id) {
            o.textContent = move.name;
            break;
        }
    }
}

function updateOrderListBlock(move) {
    for (let b of movesOrderList.children) {
        if (b.attributes.getNamedItem("move-id").value == move.id) {
            b.children[0].textContent = move.name;
        }
    }
}

function showAskAiDialog() {
    assistantDialog.showModal();
}

function closeAskAiDialog() {
    assistantDialog.close();
}

async function sendGameRules() {
    if (moves.length < 3 || moves.length % 2 == 0) {
        return;
    }
    let data = {
        Moves: moves.map(x => ({ Id: x.id, Name: x.name }))
    };
    let response = await fetch("/api/game/start", {
        method: "POST",
        headers: {
            "Content-Type": "application/json;charset=utf-8"
        },
        body: JSON.stringify(data)
    });
    if (response.status == 200) {
        data = await response.json();
        hmac = data.hmac;
        console.log('hmac is ', hmac)
        sessionGuid = data.guid;
    }
    else {
        window.alert("Request error. Can't send game rules to the server.");
        console.log(await response.text());
    }
}

async function playGame() {
    if (moves.length % 2 != 1) {
        window.alert("Can't play the game with even moves count. Please go to \"Settings\" tab and add new move.");
        return;
    }
    if (!sessionGuid) {
        window.alert("Game is not running");
        return;
    }
    let option = movesSelect.selectedOptions[0];
    let data = {
        SessionGuid: sessionGuid,
        PlayerChoice: {
            Id: option.value,
            Name: option.text
        }
    };
    let response = await fetch("/api/game/play", {
        method: "POST",
        headers: {
            "Content-Type": "application/json;charset=utf-8"
        },
        body: JSON.stringify(data)
    });
    if (response.status == 200) {
        data = await response.json();
        computerMove.textContent = data.botMove.name;
        gameResultBlock.textContent = `Game result is ${data.gameResult}`;
        if (isComputerCheating(data.botMove.name, data.secretKey)) {
            computerCheaterBlock.classList.remove("d-none");
            computerFairPlayerBlock.classList.add("d-none");
        }
        else {
            computerFairPlayerBlock.classList.remove("d-none");
            computerCheaterBlock.classList.add("d-none");
        }
        sendGameRules();
    }
    else {
        window.alert("Request error. Can't play with computer.");
        console.log(await response.text());
    }
}

function isComputerCheating(move, secretMessage) {
    const encoder = new TextEncoder();
    let str = move + secretMessage;
    let bytes = encoder.encode(str);
    let computedHmac = bytesToHex(sha3_256(bytes));
    displayHmac(move, secretMessage, computedHmac, hmac);
    return hmac != computedHmac;
}
function displayHmac(computerMove, secretKey, computedHmac, hmac) {
    secretBlock.textContent = `Computer move is ${computerMove}. Secret key is ${secretKey}`;
    computedHmacBlock.textContent = `Computed HMAC: ${computedHmac}`;
    gameHmacBlock.textContent = `Game HMAC: ${hmac}`;
    let a = document.createElement("a");
    a.href = `https://emn178.github.io/online-tools/sha3_256.html?input=${computerMove + secretKey}&input_type=utf-8&output_type=hex`;
    if (calculatorLink.firstChild) {
        calculatorLink.removeChild(calculatorLink.firstChild);
    }
    a.setAttribute("target", "_blank");
    a.setAttribute("rel", "noopener noreferrer");
    a.textContent = "Click to check is computer a fair player"
    calculatorLink.append(a);
}

function clearHmac() {
    computedHmacBlock.textContent = "";
    gameHmacBlock.textContent = "";
}

async function askQuestionToAi() {
    let questionText = questionInput.value;
    if (!questionText) {
        window.alert("Empty answer input.")
        return;
    }
    askButton.disabled = true;
    let data = {
        Moves: moves.map(x => ({ Id: x.id, Name: x.name })),
        Question: questionText,
    };
    let response = await fetch("/api/aiAssistant/askQuestion", {
        method: "POST",
        headers: {
            "Content-Type": "application/json;charset=utf-8"
        },
        body: JSON.stringify(data)
    });
    if (response.status == 200) {
        data = await response.json();
        answerBlock.removeChild(answerBlock.firstChild);
        questionInput.value = "";
        addAnswerToBlock(answerBlock, data.message);
    }
    else {
        window.alert("Request error. Can't ask ai assistant.");
        console.log(await response.text());
    }
    askButton.disabled = false;
}

function addAnswerToBlock(block, answer) {
    let div = document.createElement("div");
    let answerDiv = document.createElement("div");
    answerDiv.textContent = answer;
    div.appendChild(answerDiv);
    block.appendChild(div);
}