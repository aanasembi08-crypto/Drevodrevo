
const canvas = document.getElementById("canvas");
const modal = document.getElementById("characterModal");
const connections = document.getElementById("connections");

const addButton = document.getElementById("addCharacter");
const connectButton = document.getElementById("connectCharacters");
const scissorsButton = document.getElementById("scissorsButton");

const closeButton = document.getElementById("closeModal");
const saveButton = document.getElementById("saveCharacter");

const photoInput = document.getElementById("photo");
const preview = document.getElementById("preview");
const nameInput = document.getElementById("characterName");
const descriptionInput = document.getElementById("characterDescription");
const welcome = document.getElementById("welcome");

const characterMenu = document.getElementById("characterMenu");
const editButton = document.getElementById("editCharacter");
const deleteButton = document.getElementById("deleteCharacter");

const characterRelationships =
    document.getElementById("characterRelationships");

const STORAGE_KEY = "characterWorldData";

let characters = [];
let characterConnections = [];

let photoData = "";
let connectionMode = false;
let scissorsMode = false;

let firstCharacter = null;
let selectedCharacter = null;
let editingCharacterId = null;

// СОХРАНЕНИЕ

function saveData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
        characters,
        characterConnections
    }));
}

// ЗАГРУЗКА

function loadData() {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) return;

    try {
        const data = JSON.parse(saved);

        characters = data.characters || [];
        characterConnections = data.characterConnections || [];

        characters.forEach(createCharacterCard);

        updateConnections();
        updateWelcome();
    } catch (error) {
        console.error("Ошибка загрузки:", error);
    }
}

// МОДАЛЬНОЕ ОКНО

function resetForm() {
    photoInput.value = "";
    preview.src = "";
    preview.style.display = "none";

    nameInput.value = "";
    descriptionInput.value = "";

    photoData = "";
    editingCharacterId = null;

    document.getElementById("characterModal")
        .querySelector("h2").textContent = "Новый персонаж";

    saveButton.textContent = "Добавить";
}

addButton.addEventListener("click", () => {
    resetForm();
    modal.style.display = "flex";
});

closeButton.addEventListener("click", () => {
    modal.style.display = "none";
    resetForm();
});

// ФОТОГРАФИЯ

photoInput.addEventListener("change", () => {
    const file = photoInput.files[0];

    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
        photoData = reader.result;
        preview.src = photoData;
        preview.style.display = "block";
    };

    reader.readAsDataURL(file);
});

// ДОБАВЛЕНИЕ И РЕДАКТИРОВАНИЕ

saveButton.addEventListener("click", () => {
    const name = nameInput.value.trim();

    if (!name) {
        alert("Введи имя персонажа.");
        return;
    }

    if (editingCharacterId) {
        const character = characters.find(
            c => c.id === editingCharacterId
        );

        if (!character) return;

        character.name = name;
        character.description = descriptionInput.value.trim();

        if (photoData) {
            character.photo = photoData;
        }

        const oldCard = document.querySelector(
            `[data-id="${character.id}"]`
        );

        if (oldCard) oldCard.remove();

        createCharacterCard(character);
    } else {
        const character = {
            id: Date.now().toString(),
            name,
            description: descriptionInput.value.trim(),
            photo: photoData,
            x: 100 + Math.random() * 150,
            y: 100 + Math.random() * 150
        };

        characters.push(character);
        createCharacterCard(character);
    }

    saveData();
    updateWelcome();
    updateConnections();

    modal.style.display = "none";
    resetForm();
});

// СОЗДАНИЕ КАРТОЧКИ

function createCharacterCard(character) {
    const card = document.createElement("div");

    card.className = "character";
    card.dataset.id = character.id;

    card.style.left = (character.x || 100) + "px";
    card.style.top = (character.y || 100) + "px";

    if (character.photo) {
        const image = document.createElement("img");
        image.src = character.photo;
        image.alt = character.name;
        card.appendChild(image);
    }

    const title = document.createElement("h3");
    title.textContent = character.name;
    card.appendChild(title);

    if (character.description) {
        const description = document.createElement("p");
        description.textContent = character.description;
        card.appendChild(description);
    }

    canvas.appendChild(card);

    makeDraggable(card, character);

    return card;
}

// ПЕРЕМЕЩЕНИЕ КАРТОЧЕК

function makeDraggable(card, character) {
    let startX, startY, initialLeft, initialTop;
    let moving = false;

    card.addEventListener("pointerdown", event => {
        if (event.button !== 0) return;

        if (connectionMode || scissorsMode) return;

        if (event.target.closest("button")) return;

        moving = true;

        startX = event.clientX;
        startY = event.clientY;

        initialLeft = card.offsetLeft;
        initialTop = card.offsetTop;

        card.setPointerCapture(event.pointerId);
    });

    card.addEventListener("pointermove", event => {
        if (!moving) return;

        const dx = event.clientX - startX;
        const dy = event.clientY - startY;

        card.style.left = initialLeft + dx + "px";
        card.style.top = initialTop + dy + "px";

        updateConnections();
    });

    card.addEventListener("pointerup", () => {
        if (!moving) return;

        moving = false;

        character.x = card.offsetLeft;
        character.y = card.offsetTop;

        saveData();
        updateConnections();
    });

    card.addEventListener("pointercancel", () => {
        moving = false;
    });
}

// ПОКАЗ ПРИВЕТСТВИЯ

function updateWelcome() {
    if (!welcome) return;

    welcome.style.display =
        characters.length === 0 ? "block" : "none";
}

// СОЗДАНИЕ ОТНОШЕНИЙ

connectButton.addEventListener("click", () => {
    connectionMode = true;
    scissorsMode = false;
    firstCharacter = null;

    alert("Выбери первого персонажа, затем второго.");
});

canvas.addEventListener("click", event => {
    const card = event.target.closest(".character");

    if (!card) return;

    const characterId = card.dataset.id;

    if (scissorsMode) return;

    if (!connectionMode) return;

    if (!firstCharacter) {
        firstCharacter = characterId;
        alert("Теперь выбери второго персонажа.");
        return;
    }

    if (firstCharacter === characterId) return;

    const first = characters.find(c => c.id === firstCharacter);
    const second = characters.find(c => c.id === characterId);

    if (!first || !second) return;

    const firstLabel = prompt(
        `${first.name} → ${second.name}\nЧто ${first.name} чувствует к ${second.name}?`,
        "Любит"
    );

    if (firstLabel === null) {
        connectionMode = false;
        firstCharacter = null;
        return;
    }

    const secondLabel = prompt(
        `${second.name} → ${first.name}\nЧто ${second.name} чувствует к ${first.name}?`,
        "Не любит"
    );

    if (secondLabel === null) {
        connectionMode = false;
        firstCharacter = null;
        return;
    }

    // ПЕРВАЯ ЛИНИЯ

    characterConnections.push({
        id: Date.now().toString() + "_1",
        firstId: first.id,
        secondId: second.id,
        label: firstLabel,
        color: "#ec6b9b"
    });

    // ВТОРАЯ ЛИНИЯ

    characterConnections.push({
        id: Date.now().toString() + "_2",
        firstId: second.id,
        secondId: first.id,
        label: secondLabel,
        color: "#7c9cff"
    });

    connectionMode = false;
    firstCharacter = null;

    saveData();
    updateConnections();
});

// СТРЕЛКИ

function setupArrowMarkers() {
    let defs = connections.querySelector("defs");

    if (!defs) {
        defs = document.createElementNS(
            "http://www.w3.org/2000/svg",
            "defs"
        );

        connections.appendChild(defs);
    }

    defs.innerHTML = "";

    ["#ec6b9b", "#7c9cff", "#ffffff", "#ff5555"].forEach(color => {
        const marker = document.createElementNS(
            "http://www.w3.org/2000/svg",
            "marker"
        );

        marker.setAttribute("id", "arrow-" + color.replace("#", ""));
        marker.setAttribute("viewBox", "0 0 10 10");
        marker.setAttribute("refX", "9");
        marker.setAttribute("refY", "5");
        marker.setAttribute("markerWidth", "7");
        marker.setAttribute("markerHeight", "7");
        marker.setAttribute("orient", "auto");

        const path = document.createElementNS(
            "http://www.w3.org/2000/svg",
            "path"
        );

        path.setAttribute("d", "M 0 0 L 10 5 L 0 10 z");
        path.setAttribute("fill", color);

        marker.appendChild(path);
        defs.appendChild(marker);
    });
}

// ОТРИСОВКА ЛИНИЙ

function updateConnections() {
    setupArrowMarkers();

    connections.querySelectorAll(".connection-line, .connection-label")
        .forEach(element => element.remove());

    const groups = {};

    characterConnections.forEach(connection => {
        const key = [connection.firstId, connection.secondId]
            .sort().join("_");

        if (!groups[key]) groups[key] = [];

        groups[key].push(connection);
    });

    Object.values(groups).forEach(group => {
        group.forEach((connection, index) => {
            const firstCard = document.querySelector(
                `[data-id="${connection.firstId}"]`
            );

            const secondCard = document.querySelector(
                `[data-id="${connection.secondId}"]`
            );

            if (!firstCard || !secondCard) return;

            const x1 = firstCard.offsetLeft + firstCard.offsetWidth / 2;
            const y1 = firstCard.offsetTop + firstCard.offsetHeight / 2;

            const x2 = secondCard.offsetLeft + secondCard.offsetWidth / 2;
            const y2 = secondCard.offsetTop + secondCard.offsetHeight / 2;

            const dx = x2 - x1;
            const dy = y2 - y1;

            const length = Math.sqrt(dx * dx + dy * dy) || 1;

            const offset = group.length > 1
                ? (index === 0 ? -25 : 25)
                : 0;

            const shiftX = -dy / length * offset;
            const shiftY = dx / length * offset;

            const line = document.createElementNS(
                "http://www.w3.org/2000/svg",
                "line"
            );

            line.setAttribute("x1", x1 + shiftX);
            line.setAttribute("y1", y1 + shiftY);
            line.setAttribute("x2", x2 + shiftX);
            line.setAttribute("y2", y2 + shiftY);

            line.setAttribute("stroke", connection.color);
            line.setAttribute("stroke-width", "3");
            line.setAttribute("marker-end",
                "url(#arrow-" + connection.color.replace("#", "") + ")");

            line.classList.add("connection-line");
            line.style.pointerEvents = "stroke";
            line.style.cursor = "pointer";

            line.addEventListener("click", event => {
                if (!scissorsMode) return;

                event.stopPropagation();

                characterConnections =
                    characterConnections.filter(c => c.id !== connection.id);

                saveData();
                updateConnections();

                scissorsMode = false;
                scissorsButton.classList.remove("active");
            });

            connections.appendChild(line);

            const text = document.createElementNS(
                "http://www.w3.org/2000/svg",
                "text"
            );

            text.setAttribute("x", (x1 + x2) / 2 + shiftX);
            text.setAttribute("y", (y1 + y2) / 2 + shiftY - 8);

            text.setAttribute("fill", connection.color);
            text.setAttribute("text-anchor", "middle");
            text.setAttribute("font-size", "13");

            text.textContent = connection.label;
            text.classList.add("connection-label");

            connections.appendChild(text);
        });
    });
}

// НОЖНИЦЫ

scissorsButton.addEventListener("click", () => {
    scissorsMode = !scissorsMode;
    connectionMode = false;
    firstCharacter = null;

    scissorsButton.classList.toggle("active", scissorsMode);

    if (scissorsMode) {
        alert("Нажми на линию, которую хочешь удалить.");
    }
});

// РЕДАКТИРОВАНИЕ И УДАЛЕНИЕ

canvas.addEventListener("contextmenu", event => {
    const card = event.target.closest(".character");

    if (!card) return;

    event.preventDefault();

    selectedCharacter = card.dataset.id;

    characterMenu.style.display = "block";
    characterMenu.style.left = event.clientX + "px";
    characterMenu.style.top = event.clientY + "px";
});

document.addEventListener("click", event => {
    if (!characterMenu.contains(event.target)) {
        characterMenu.style.display = "none";
    }
});

editButton.addEventListener("click", () => {
    const character = characters.find(
        c => c.id === selectedCharacter
    );

    if (!character) return;

    editingCharacterId = character.id;

    nameInput.value = character.name;
    descriptionInput.value = character.description || "";

    photoData = "";

    if (character.photo) {
        preview.src = character.photo;
        preview.style.display = "block";
    } else {
        preview.style.display = "none";
    }

    document.getElementById("characterModal")
        .querySelector("h2").textContent = "Редактировать персонажа";

    saveButton.textContent = "Сохранить";

    modal.style.display = "flex";
    characterMenu.style.display = "none";

    if (characterRelationships) {
        characterRelationships.innerHTML = "";

        characterConnections
            .filter(c => c.firstId === character.id)
            .forEach(connection => {
                const other = characters.find(
                    c => c.id === connection.secondId
                );

                if (!other) return;

                const item = document.createElement("div");
                item.className = "relationship-item";
                item.textContent = `${other.name}: ${connection.label}`;

                characterRelationships.appendChild(item);
            });
    }
});

deleteButton.addEventListener("click", () => {
    if (!selectedCharacter) return;

    const confirmed = confirm("Удалить этого персонажа?");

    if (!confirmed) return;

    characters = characters.filter(
        c => c.id !== selectedCharacter
    );

    characterConnections = characterConnections.filter(
        c => c.firstId !== selectedCharacter &&
             c.secondId !== selectedCharacter
    );

    const card = document.querySelector(
        `[data-id="${selectedCharacter}"]`
    );

    if (card) card.remove();

    selectedCharacter = null;

    characterMenu.style.display = "none";

    saveData();
    updateConnections();
    updateWelcome();
});

// ЗАПУСК

setupArrowMarkers();
loadData();
