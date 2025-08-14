class QuantumTodo {
  constructor() {
    this.todos = JSON.parse(localStorage.getItem("quantumTodos")) || [];
    this.currentFilter = "all";
    this.editingId = null;

    this.initElements();
    this.initEventListeners();
    this.initParticles();
    this.render();
  }

  initElements() {
    this.todoInput = document.getElementById("todoInput");
    this.addBtn = document.getElementById("addBtn");
    this.todoList = document.getElementById("todoList");
    this.emptyState = document.getElementById("emptyState");
    this.filterBtns = document.querySelectorAll(".filter-btn");
    this.editModal = document.getElementById("editModal");
    this.editInput = document.getElementById("editInput");
    this.saveEditBtn = document.getElementById("saveEdit");
    this.cancelEditBtn = document.getElementById("cancelEdit");

    // Stats elements
    this.totalTasksEl = document.getElementById("totalTasks");
    this.activeTasksEl = document.getElementById("activeTasks");
    this.completedTasksEl = document.getElementById("completedTasks");
  }

  initEventListeners() {
    this.addBtn.addEventListener("click", () => this.addTodo());
    this.todoInput.addEventListener("keypress", (e) => {
      if (e.key === "Enter") this.addTodo();
    });

    this.filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => this.setFilter(btn.dataset.filter));
    });

    this.saveEditBtn.addEventListener("click", () => this.saveEdit());
    this.cancelEditBtn.addEventListener("click", () => this.closeEditModal());
    this.editInput.addEventListener("keypress", (e) => {
      if (e.key === "Enter") this.saveEdit();
    });

    this.editModal.addEventListener("click", (e) => {
      if (e.target === this.editModal) this.closeEditModal();
    });
  }

  initParticles() {
    const particlesContainer = document.getElementById("particles");

    for (let i = 0; i < 50; i++) {
      setTimeout(() => {
        this.createParticle(particlesContainer);
      }, i * 100);
    }

    setInterval(() => {
      this.createParticle(particlesContainer);
    }, 300);
  }

  createParticle(container) {
    const particle = document.createElement("div");
    particle.className = "particle";
    particle.style.left = Math.random() * 100 + "vw";
    particle.style.animationDelay = Math.random() * 15 + "s";
    particle.style.animationDuration = Math.random() * 10 + 10 + "s";

    container.appendChild(particle);

    setTimeout(() => {
      if (particle.parentNode) {
        particle.parentNode.removeChild(particle);
      }
    }, 25000);
  }

  addTodo() {
    const text = this.todoInput.value.trim();
    if (!text) return;

    const todo = {
      id: Date.now(),
      text,
      completed: false,
      createdAt: new Date().toISOString(),
    };

    this.todos.push(todo);
    this.todoInput.value = "";
    this.save();
    this.render();
    this.animateAdd();
  }

  toggleTodo(id) {
    const todo = this.todos.find((t) => t.id === id);
    if (todo) {
      todo.completed = !todo.completed;
      this.save();
      this.render();
    }
  }

  deleteTodo(id) {
    const todoElement = document.querySelector(`[data-id="${id}"]`);
    if (todoElement) {
      todoElement.style.animation = "slideInRight 0.3s ease reverse";
      setTimeout(() => {
        this.todos = this.todos.filter((t) => t.id !== id);
        this.save();
        this.render();
      }, 300);
    }
  }

  editTodo(id) {
    const todo = this.todos.find((t) => t.id === id);
    if (todo) {
      this.editingId = id;
      this.editInput.value = todo.text;
      this.editModal.classList.add("active");
      this.editInput.focus();
    }
  }

  saveEdit() {
    const newText = this.editInput.value.trim();
    if (!newText) return;

    const todo = this.todos.find((t) => t.id === this.editingId);
    if (todo) {
      todo.text = newText;
      this.save();
      this.render();
      this.closeEditModal();
    }
  }

  closeEditModal() {
    this.editModal.classList.remove("active");
    this.editingId = null;
    this.editInput.value = "";
  }

  setFilter(filter) {
    this.currentFilter = filter;
    this.filterBtns.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.filter === filter);
    });
    this.render();
  }

  getFilteredTodos() {
    switch (this.currentFilter) {
      case "active":
        return this.todos.filter((todo) => !todo.completed);
      case "completed":
        return this.todos.filter((todo) => todo.completed);
      default:
        return this.todos;
    }
  }

  render() {
    const filteredTodos = this.getFilteredTodos();

    if (filteredTodos.length === 0) {
      this.todoList.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">🚀</div>
                    <h3>No missions detected</h3>
                    <p>Your quantum task space is empty. Deploy your first mission!</p>
                </div>
            `;
    } else {
      this.todoList.innerHTML = filteredTodos
        .map(
          (todo) => `
                <div class="todo-item ${
                  todo.completed ? "completed" : ""
                }" data-id="${todo.id}">
                    <div class="todo-content">
                        <div class="todo-checkbox ${
                          todo.completed ? "checked" : ""
                        }" 
                                onclick="app.toggleTodo(${todo.id})"></div>
                        <span class="todo-text">${this.escapeHtml(
                          todo.text
                        )}</span>
                    </div>
                    <div class="todo-actions">
                        <button class="action-btn edit-btn" onclick="app.editTodo(${
                          todo.id
                        })">✏️</button>
                        <button class="action-btn delete-btn" onclick="app.deleteTodo(${
                          todo.id
                        })">🗑️</button>
                    </div>
                </div>
            `
        )
        .join("");
    }

    this.updateStats();
  }

  updateStats() {
    const total = this.todos.length;
    const completed = this.todos.filter((t) => t.completed).length;
    const active = total - completed;

    this.totalTasksEl.textContent = total;
    this.activeTasksEl.textContent = active;
    this.completedTasksEl.textContent = completed;

    // Animate counter changes
    [this.totalTasksEl, this.activeTasksEl, this.completedTasksEl].forEach(
      (el) => {
        el.style.transform = "scale(1.2)";
        setTimeout(() => {
          el.style.transform = "scale(1)";
        }, 200);
      }
    );
  }

  animateAdd() {
    this.addBtn.style.transform = "scale(0.95)";
    setTimeout(() => {
      this.addBtn.style.transform = "scale(1)";
    }, 150);
  }

  escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }

  save() {
    localStorage.setItem("quantumTodos", JSON.stringify(this.todos));
  }
}

// Initialize the app
const app = new QuantumTodo();

// Add some extra visual effects
document.addEventListener("DOMContentLoaded", function () {
  // Add hover sound effects (visual feedback)
  document.querySelectorAll("button").forEach((button) => {
    button.addEventListener("mouseenter", function () {
      this.style.filter = "brightness(1.2)";
    });
    button.addEventListener("mouseleave", function () {
      this.style.filter = "brightness(1)";
    });
  });

  // Add typing effect to placeholder
  const input = document.getElementById("todoInput");
  const originalPlaceholder = input.placeholder;

  input.addEventListener("focus", function () {
    this.placeholder = "";
    let i = 0;
    const typeInterval = setInterval(() => {
      if (i < originalPlaceholder.length) {
        this.placeholder += originalPlaceholder.charAt(i);
        i++;
      } else {
        clearInterval(typeInterval);
      }
    }, 50);
  });
});
