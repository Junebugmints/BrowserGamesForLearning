
let isLoading = false;

let gameState = new Proxy({
    currency: 0,
    clickPower: 1,
    condensorIncrementCost: 10,
    condensorCount: 0,
    condensorCost: 25
}, {
    set(target, property, value) {
        target[property] = value;

        if (!isLoading) {
            updateUI();
        }

        return true;
    }
});

const gatherBtn = document.getElementById("gather-btn");
const condensorIncrementBtn = document.getElementById("condensor-increment-btn");
const condensorBtn = document.getElementById("condensor-btn");
const resetBtn = document.getElementById("reset-btn");

let currencyEl = document.getElementById("vapor");
let clickPowerEl = document.getElementById("pressure");
let condensorIncrementCostEl = document.getElementById("condensor-increment-cost");
let vps = document.getElementById("vps");
let condensorCountEl = document.getElementById("condensor-count");
let condensorCostEl = document.getElementById("condensor-cost");

function updateUI() {
    currencyEl.textContent = formatNumber(gameState.currency);
    clickPowerEl.textContent = gameState.clickPower;
    condensorIncrementCostEl.textContent = formatNumber(gameState.condensorIncrementCost);
    vps.textContent = formatNumber(gameState.condensorCount);
    condensorCountEl.textContent = gameState.condensorCount;
    condensorCostEl.textContent = formatNumber(gameState.condensorCost);

    condensorIncrementBtn.disabled = gameState.currency < gameState.condensorIncrementCost;
    condensorBtn.disabled = gameState.currency < gameState.condensorCost;
}

/* function formatNumber(num) {
    if (num >= 1000000000) {
        num /= 1000000000;
        return num.toFixed(2) + "B";
    } 
    else if (num >= 1000000) {
        num /= 1000000;
        return num.toFixed(2) + "M";
    } else if (num >= 1000) {
        num /= 1000;
        return num.toFixed(2) + "K";
    } else return Math.floor(num);
} */


function formatNumber(value) {
    const suffixes = [
        "", "K", "M", "B", "T",
        "Qa", "Qi", "Sx", "Sp", "Oc",
        "No", "Dc", "UDc", "DDc", "TDc",
        "QaDc", "QiDc", "SxDc", "SpDc", "OcDc",
        "NoDc", "Vg", "UVg", "DVg", "TVg",
        "QaVg", "QiVg", "SxVg", "SpVg", "OcVg",
        "NoVg", "Tg", "UTg", "DTg", "TTg",
        "QaTg", "QiTg", "SxTg", "SpTg", "OcTg",
        "NoTg", "Qag", "UQag", "DQag", "TQag",
        "QaQag", "QiQag", "SxQag", "SpQag", "OcQag",
        "NoQag", "Qig", "UQig", "DQig", "TQig",
        "QaQig", "QiQig", "SxQig", "SpQig", "OcQig",
        "NoQig", "Sxg", "USxg", "DSxg", "TSxg",
        "QaSxg", "QiSxg", "SxSxg", "SpSxg", "OcSxg",
        "NoSxg", "Spg", "USpg", "DSpg", "TSpg",
        "QaSpg", "QiSpg", "SxSpg", "SpSpg", "OcSpg",
        "NoSpg", "Ocg", "UOcg", "DOcg", "TOcg",
        "QaOcg", "QiOcg", "SxOcg", "SpOcg", "OcOcg",
        "NoOcg", "Nog", "UNog", "DNog", "TNog",
        "QaNog", "QiNog", "SxNog", "SpNog", "OcNog",
        "NoNog", "C"
    ];

    let num = new BigNumber(value);

    if (num.abs().lt(1000)) {
        return num.integerValue(BigNumber.ROUND_FLOOR).toString();
    }

    let tier = Math.floor(num.abs().e / 3);

    if (tier >= suffixes.length) {
        return num.toExponential(2);
    }

    let scaled = num.dividedBy(new BigNumber(1000).pow(tier));

    return scaled.toFixed(2) + suffixes[tier];
}


function saveGame() {
    localStorage.setItem("brightPoolsSave", JSON.stringify(gameState));
}

function loadGame() {
    const savedData = localStorage.getItem("brightPoolsSave");
    if (savedData != null) {
        const parsedData = JSON.parse(savedData);

        isLoading = true;

        gameState.currency = parsedData.currency ?? 0;
        gameState.clickPower = parsedData.clickPower ?? 1;
        gameState.condensorIncrementCost = parsedData.condensorIncrementCost ?? 10;
        gameState.condensorCount = parsedData.condensorCount ?? 0;
        gameState.condensorCost = parsedData.condensorCost ?? 25;

        isLoading = false;
    }
}

gatherBtn.addEventListener("click", () => {
    gameState.currency += gameState.clickPower
});

condensorIncrementBtn.addEventListener("click", () => {
    if (gameState.currency >= gameState.condensorIncrementCost) {
        gameState.currency -= gameState.condensorIncrementCost;
        gameState.clickPower++;
        gameState.condensorIncrementCost = Math.floor(gameState.condensorIncrementCost * 1.5);
    }
});

condensorBtn.addEventListener("click", () => {
    if (gameState.currency >= gameState.condensorCost) {
        gameState.currency -= gameState.condensorCost;
        gameState.condensorCount++;
        gameState.condensorCost = Math.floor(gameState.condensorCost * 1.5);
    }
});

resetBtn.addEventListener("click", () => {
    if (confirm("Are you sure you want to wipe your progress?")) {
        localStorage.removeItem("brightPoolsSave");
        location.reload();
    }

})

loadGame();
updateUI();

setInterval(() => {
    if (gameState.condensorCount > 0) {
        gameState.currency += gameState.condensorCount / 100;   
    }

}, 10)

setInterval(() => {
    saveGame();
}, 5000)

/*
local upgrade1Interval = 10
local upgrade1Last = 0
function upgrade1
    if currentGameTick >= upgrade1Last + upgrade1Interval then
        gameState.currency += gameState.condensorCount / 10
        upgrade1Last = currentGameTick
    end
    code needed
end

function upgrade2
    code needed
end

function upgrade3
    code needed
end

function savegame()
    code needed
end

local ticks = 0
local autosaveInterval = 5
local nextSave = 0
while true
    upgrade1()
    upgrade2()
    upgrade3()

    if currentGameTick >= nextSave then
        savegame()
        nextSave = currentGameTick + autosaveInterval
    end

end
*/
