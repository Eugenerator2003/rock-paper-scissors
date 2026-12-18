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


document.addEventListener("DOMContentLoaded", initMovesArray);
addNewMoveButton.addEventListener("click", generateNewMove);
playGameButton.addEventListener("click", playGame);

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
    nextId++;
}

function addMoveToSelect(move) {
    let option = document.createElement("option");
    option.value = move.id;
    option.text = move.name;
    movesSelect.add(option, null)
}

function addMoveToOrderList(move) {
    let div = createMoveBlock(move);
    addDeleteButton(div, move);
    movesOrderList.appendChild(div);
}

function createMoveBlock(move) {
    let div = document.createElement("div");
    div.textContent = move.name;
    div.className = "move-block d-flex justify-content-between";
    let idAttr = document.createAttribute("move-id");
    idAttr.value = move.id; 
    let nameAttr = document.createAttribute("move-name");
    nameAttr.value = move.name;
    div.attributes.setNamedItem(idAttr);
    div.attributes.setNamedItem(nameAttr);
    return div;
}

function addDeleteButton(div, move) {
    let deleteButton = document.createElement("button");
    deleteButton.textContent = "X";
    deleteButton.className = "btn btn-danger";
    deleteButton.addEventListener("click", () => {
        removeMove(move.id);
    });
    div.appendChild(deleteButton);
}

function removeMove(id) {
    if (moves.length > 3) {
        moves = moves.filter(x => x.id != id);
        removeMoveFromSelect(id);
        removeMoveFromOrderList(id);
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

function removeMoveFromOrderList(id) {
    for (let b of movesOrderList.children) {
        if (b.attributes.getNamedItem("move-id").value == id) {
            movesOrderList.removeChild(b);
            break;
        }
    }
}

function generateNewMove() {
    addMove(faker.person.firstName());
    console.log(moves.length);
}

async function sendGameRules() {
    if (moves.length < 3 || moves % 2 == 0) {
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
        console.log(data);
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
    return hmac != computedHmac;
}