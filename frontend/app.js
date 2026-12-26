const API = "/api/tasks";

async function loadTasks() {
    const response = await fetch(API);
    const tasks = await response.json();

    const container = document.getElementById("tasks");
    container.innerHTML = "";

    tasks.forEach(task => {
        const div = document.createElement("div");
        div.className = "task";

        const title = document.createElement("strong");
        title.textContent = task.title;

        const description = document.createElement("p");
        description.textContent = task.description || "";

        const status = document.createElement("p");
        status.textContent = "Status: " + task.status;

        const update = document.createElement("button");
        update.textContent = "Toggle Status";
        update.onclick = () => updateTask(task.id, task.status);

        const remove = document.createElement("button");
        remove.textContent = "Delete";
        remove.onclick = () => deleteTask(task.id);

        div.append(title, description, status, update, remove);
        container.appendChild(div);
    });
}

async function addTask() {
    const title = document.getElementById("title").value;
    const description = document.getElementById("description").value;

    const response = await fetch(API, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({title, description})
    });

    if (!response.ok) {
        alert("Unable to create task");
        return;
    }

    document.getElementById("title").value = "";
    document.getElementById("description").value = "";

    loadTasks();
}

async function updateTask(id, currentStatus) {
    await fetch(`${API}/${id}`, {
        method: "PUT",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
            status: currentStatus === "PENDING"
                ? "COMPLETED"
                : "PENDING"
        })
    });

    loadTasks();
}

async function deleteTask(id) {
    await fetch(`${API}/${id}`, {method: "DELETE"});
    loadTasks();
}

loadTasks();
