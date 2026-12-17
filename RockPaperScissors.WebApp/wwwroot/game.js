import { sha3_256 } from 'https://esm.sh/@noble/hashes/sha3.js';
import { bytesToHex } from 'https://esm.sh/@noble/hashes/utils.js';

const movesSelect = document.getElementById("movesSelect");
const playGameButton = document.getElementById("playGameButton");
const gameResultBlock = document.getElementById("gameResultBlock");
const computerMove = document.getElementById("computerMove");
const computerCheaterBlock = document.getElementById("computerCheaterBlock");
const computerFairPlayerBlock = document.getElementById("computerFairPlayerBlock");

document.addEventListener("DOMContentLoaded", initMovesArray);
playGameButton.addEventListener("click", playGame);

let nextId = 0;
let moves = [];
let sessionGuid;
let hmac;

function initMovesArray() {
    addMove("Rock");
    addMove("Scissors");
    addMove("Paper");
    sendGameRules();
}

class Move {
    constructor(id, name) {
        this.id = id;
        this.name = name;
    }
}

function addMove(name) {
    let id = ++nextId;
    moves.push(new Move(id, name));
    let option = document.createElement("option");
    option.value = nextId;
    option.text = name;
    movesSelect.add(option, null)
}

function removeMove(id) {
    if (moves.length > 3) {
        moves = moves.filter(x => x.Id == id);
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
        window.alert("Request error. Can't start the game.");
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
        window.alert("Request error. Can't play the game.");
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