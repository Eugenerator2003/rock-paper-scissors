import { sha3_256 } from 'https://esm.sh/@noble/hashes/sha3.js';
import { bytesToHex } from 'https://esm.sh/@noble/hashes/utils.js';
import { Sortable } from 'https://cdn.jsdelivr.net/npm/sortablejs/+esm';

const movesSelect = document.getElementById("movesSelect");
const playGameButton = document.getElementById("playGameButton");
const gameResultBlock = document.getElementById("gameResultBlock");
const computerMove = document.getElementById("computerMove");
const computerCheaterBlock = document.getElementById("computerCheaterBlock");
const computerFairPlayerBlock = document.getElementById("computerFairPlayerBlock");
const movesOrderBlock = document.getElementById("movesOrderBlock");

document.addEventListener("DOMContentLoaded", initMovesArray);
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
    Sortable.create(movesOrderBlock, {
        animation: 200,
        onUpdate: (evt) => {
            const [movedItem] = moves.splice(evt.oldIndex, 1);
            moves.splice(evt.newIndex, 0, movedItem);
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
    let div = document.createElement("div");
    div.textContent = move.name;
    div.classList.add("move-block");
    let idAttr = document.createAttribute("move-id");
    idAttr.value = move.id;
    let nameAttr = document.createAttribute("move-name");
    nameAttr.value = move.name;
    div.attributes.setNamedItem(idAttr);
    div.attributes.setNamedItem(nameAttr);
    movesOrderBlock.appendChild(div);
}

function removeMove(id) {
    if (moves.length > 3) {
        moves = moves.filter(x => x.Id != id);
    }
}

async function sendGameRules() {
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