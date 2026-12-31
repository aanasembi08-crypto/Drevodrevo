
const createButton = document.getElementById("createProject");
const projectsContainer = document.getElementById("projects");

createButton.addEventListener("click", function() {
    const name = prompt("Введите название проекта:");

    if (!name || !name.trim()) return;

    const project = document.createElement("div");
    project.className = "project";
    project.style.cursor = "pointer";

    const title = document.createElement("h3");
    title.textContent = name.trim();

    const description = document.createElement("p");
    description.textContent = "Новый проект";

    project.appendChild(title);
    project.appendChild(description);

    project.addEventListener("click", function() {
        window.location.href = "canvas.html";
    });

    projectsContainer.appendChild(project);
});
