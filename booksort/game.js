let shelf = [];
let selectedIndex = null;
let moves = 0;
let difLevel = 5;
let playVictory = true;
let tonePitches = [
    220,
    275,
    330,
    440,
    550,
    660,
    880,
    1100,
    1320,
    1760
];


const shelfDiv = document.getElementById("shelf");
const statusText = document.getElementById("status");
const scrambleBtn = document.getElementById("scramble-btn");
const movesText = document.getElementById("moves");
const easyBtn = document.getElementById("easy-btn");
const mediumBtn = document.getElementById("medium-btn");
const hardBtn = document.getElementById("hard-btn");
const colorPalette = [
  "#22d3ee",
  "#ef4444",
  "#facc15",
  "#fb923c",
  "#a855f7",
  "#34d399",
  "#f472b6",
  "#60a5fa",
  "#fb7185",
  "#a3e635"
];
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

const heights = {
    hard: [1,2,3,4,5,6,7,8,9,10],
    med: [1,3,4,6,7,8,10],
    easy: [1,3,5,7,9]
};

let palette = heights["easy"];

let seed = Math.floor(Date.now() /1000);
function seededRandom() {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
}

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

function playTone(freq, duration){
    if(audioCtx.state === "suspended") {
        audioCtx.resume();
    }
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
}

async function renderShelf() {
    shelfDiv.innerHTML = "";
    for (let index = 0; index < shelf.length; index++) {
        const bookDiv = document.createElement("div");
        bookDiv.style.width = "60px";
        bookDiv.style.height = (shelf[index].height * 35) + "px";
        bookDiv.style.backgroundColor = shelf[index].color;
        bookDiv.style.borderRadius = "6px 6px 2px 2px";
        bookDiv.style.cursor = "pointer";
        if (index === selectedIndex) {
            bookDiv.style.outline = "3px solid white";
            bookDiv.style.transform = "translateY(-10px)";
        }
        shelfDiv.appendChild(bookDiv);
        bookDiv.addEventListener("click", () => {
            handleBookClick(index);
        })
    }
    if (isSorted()) {
        if (playVictory) {
            await sleep(250);
            playVictory = false;
            for (let i = 0; i < shelf.length; i++) {
            
                const pitch = (tonePitches[i]);
                const bookDiv = shelfDiv.children[i];
                playTone(pitch, 0.25);
                bookDiv.style.outline = "3px solid white";
                bookDiv.style.transform = "translateY(-10px)";
                await sleep(250);
            }
            /*await sleep(250);
            playTone(523.25, 0.3);
            setTimeout(() => playTone(659.25, 0.3), 120);
            setTimeout(() => playTone(783.99, 0.5), 240); */
        }
        
    }
}

function handleBookClick(clickedIndex) {
    let toneIndex = palette.indexOf(shelf[clickedIndex].height);
    let playToneSound = true;
    if (selectedIndex === null) {
        selectedIndex = clickedIndex;
        statusText.textContent = "Now click a second book to swap!";
        renderShelf();
    } else if (selectedIndex === clickedIndex) {
        selectedIndex = null;
        statusText.textContent = "Click two books to swap them!";
        renderShelf();
        playToneSound = false;
    } else {
        let temp = shelf[selectedIndex];
        shelf[selectedIndex] = shelf[clickedIndex];
        moves++;
        movesText.textContent = `Moves: ${moves}`;
        shelf[clickedIndex] = temp;
        selectedIndex = null;
        playToneSound = false;
        if (isSorted()) {
            statusText.textContent = `Shelf sorted in ${moves} ${moves === 1 ? "move" : "moves"}! You win!`;
        } else {
            statusText.textContent = "Click two books to swap them!";
        }
        renderShelf();
    }
    const pitch = (tonePitches[toneIndex]);
    console.log(`Clicked index: ${clickedIndex}, Tone index: ${toneIndex}, Pitch: ${pitch}`);
    if (playToneSound) {
        playTone(pitch, 0.25);
    }
}

function isSorted() {
    for (let i = 0; i < shelf.length - 1; i++) {
        if (shelf[i].height > shelf[i + 1].height) {
            return false;
        }
    }
    return true;
}

function scrambleShelf() {
    do {
        for (let i = 0; i < 15; i++) {
            let a = Math.floor(seededRandom() * shelf.length);
            let b = Math.floor(seededRandom() * shelf.length);

            let temp = shelf[a];
            shelf[a] = shelf[b];
            shelf[b] = temp;
        }
    } while (isSorted());
    selectedIndex = null;
    moves = 0;
    movesText.textContent = "Moves: 0";
    statusText.textContent = "Click two books to swap them!";
    renderShelf();
}

function setDifficulty(count) {
    playVictory = true;
    difLevel = count;
    if (difLevel === 5) {
        palette = heights["easy"];
    } else if (difLevel === 7) {
        palette = heights["med"];
    } else if (difLevel === 10) {
        palette = heights["hard"];
    }
    const shuffledColors = [...colorPalette].sort(() => seededRandom() - 0.5);
    shelf = [];
    for (let i = 0; i < difLevel; i++) {
        shelf.push({ color: shuffledColors[i], height: palette[i] });
    }
    scrambleShelf();
}

scrambleBtn.addEventListener("click", () => setDifficulty(difLevel));
easyBtn.addEventListener("click", () => setDifficulty(5));
mediumBtn.addEventListener("click", () => setDifficulty(7));
hardBtn.addEventListener("click", () => setDifficulty(10));
//scrambleShelf();
setDifficulty(5);