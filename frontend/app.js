// Backend URL. Deploy pannumbodhu ALB / API domain-ku maathunga
const API_URL = "http://localhost:3000";

const statusEl = document.getElementById("status");
const listEl = document.getElementById("list");
const form = document.getElementById("form");
const input = document.getElementById("text");

async function checkHealth() {
  try {
    const res = await fetch(`${API_URL}/api/health`);
    const data = await res.json();
    statusEl.textContent = `Backend connected (storage: ${data.storage})`;
  } catch {
    statusEl.innerHTML = '<span class="err">Backend connect aagala. Server run aagudha check pannunga.</span>';
  }
}

async function loadNotes() {
  try {
    const res = await fetch(`${API_URL}/api/notes`);
    const notes = await res.json();
    listEl.innerHTML = "";
    notes.forEach((n) => {
      const li = document.createElement("li");
      li.textContent = n.text;
      listEl.appendChild(li);
    });
  } catch {
    /* health check already shows the error */
  }
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  await fetch(`${API_URL}/api/notes`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  });
  input.value = "";
  loadNotes();
});

checkHealth();
loadNotes();
