const API = "/api/tasks";

async function loadTasks() {
    const container = document.getElementById("tasks");
    const count = document.getElementById("task-count");
    container.innerHTML = "";

    try {
        const response = await fetch(API);
        if (!response.ok) {
            throw new Error("Unable to load tasks");
        }

        const tasks = await response.json();
        count.textContent = tasks.length;

        if (tasks.length === 0) {
            const empty = document.createElement("div");
            empty.className = "empty-state";

            const title = document.createElement("strong");
            title.textContent = "No tasks yet";

            const message = document.createElement("p");
            message.textContent = "Add your first task above.";

            empty.append(title, message);
            container.appendChild(empty);
            return;
        }

        tasks.forEach(task => {
            const completed = task.status === "COMPLETED";
            const div = document.createElement("div");
            div.className = completed ? "task completed" : "task";

            const content = document.createElement("div");
            content.className = "task-content";

            const titleRow = document.createElement("div");
            titleRow.className = "task-title-row";

            const title = document.createElement("strong");
            title.className = "task-title";
            title.textContent = task.title;

            const status = document.createElement("span");
            status.className = completed ? "status completed" : "status pending";
            status.textContent = completed ? "Completed" : "Pending";

            titleRow.append(title, status);
            content.appendChild(titleRow);

            if (task.description) {
                const description = document.createElement("p");
                description.className = "task-description";
                description.textContent = task.description;
                content.appendChild(description);
            }

            const actions = document.createElement("div");
            actions.className = "task-actions";

            const update = document.createElement("button");
            update.className = "icon-button toggle";
            update.type = "button";
            update.textContent = completed ? "Reopen" : "Complete";
            update.onclick = () => updateTask(task.id, task.status);

            const remove = document.createElement("button");
            remove.className = "icon-button delete";
            remove.type = "button";
            remove.textContent = "×";
            remove.title = "Delete task";
            remove.setAttribute("aria-label", "Delete " + task.title);
            remove.onclick = () => deleteTask(task.id);

            actions.append(update, remove);
            div.append(content, actions);
            container.appendChild(div);
        });
    } catch (error) {
        count.textContent = "!";
        container.innerHTML = '<div class="empty-state error-state"><strong>Tasks unavailable</strong><p>Please check the API connection.</p></div>';
    }
}

async function addTask() {
    const titleInput = document.getElementById("title");
    const descriptionInput = document.getElementById("description");
    const feedback = document.getElementById("task-feedback");
    const submitButton = document.querySelector("#task-form button[type='submit']");
    const title = titleInput.value.trim();
    const description = descriptionInput.value.trim();

    feedback.textContent = "";
    if (!title) {
        titleInput.focus();
        return;
    }

    submitButton.disabled = true;

    try {
        const response = await fetch(API, {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({title, description})
        });

        if (!response.ok) {
            const result = await response.json();
            feedback.textContent = result.error || "The server could not create this task.";
            return;
        }

        titleInput.value = "";
        descriptionInput.value = "";
        await loadTasks();
        titleInput.focus();
    } catch (error) {
        feedback.textContent = "Could not reach the task service. Please try again.";
    } finally {
        submitButton.disabled = false;
    }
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

document.getElementById("task-form").addEventListener("submit", event => {
    event.preventDefault();
    addTask();
});

loadTasks();
