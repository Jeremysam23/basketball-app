const playersList = document.getElementById("playersList");
const myTeamList = document.getElementById("myTeam");

// Fetch and render available players
function loadPlayers() {
  playersList.innerHTML = "";
  fetch("/players")
    .then(res => res.json())
    .then(players => {
      players.forEach(p => {
        const li = document.createElement("li");
        li.innerHTML = `
          <span>${escapeHtml(p.Player)} (${escapeHtml(p.Team)})</span>
          <button onclick="addToTeam('${escapeForJs(p.Player)}','${escapeForJs(p.Team)}')">Add</button>
        `;
        playersList.appendChild(li);
      });
    })
    .catch(err => console.error("Failed to load players:", err));
}

// Add player to myteam
function addToTeam(name, team) {
  fetch("/myteam", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ Player: name, Team: team })
  })
    .then(async res => {
      if (!res.ok) {
        const data = await res.json();
        return alert(data.message || "Failed to add player");
      }
      return res.json();
    })
    .then(() => loadMyTeam())
    .catch(err => console.error("Add failed:", err));
}

// Fetch and render my team (uses _id)
function loadMyTeam() {
  myTeamList.innerHTML = "";
  fetch("/myteam")
    .then(res => res.json())
    .then(team => {
      team.forEach(p => {
        // p._id is an ObjectId; use its string representation
        const id = p._id && p._id.$oid ? p._id.$oid : (p._id || "");
        // Modern drivers usually return { _id: "..." } or { _id: { $oid: "..." } }
        const strId = typeof id === "string" ? id : (p._id.toString ? p._id.toString() : "");
        const li = document.createElement("li");
        li.innerHTML = `
          <span>${escapeHtml(p.Player)} (${escapeHtml(p.Team)})</span>
          <button class="remove-btn" onclick="removeFromTeam('${strId}')">Remove</button>
        `;
        myTeamList.appendChild(li);
      });
    })
    .catch(err => console.error("Failed to load my team:", err));
}

// Remove player by document id
function removeFromTeam(id) {
  if (!id) return alert("Invalid id for deletion");
  fetch(`/myteam/${id}`, { method: "DELETE" })
    .then(async res => {
      if (!res.ok) {
        const data = await res.json();
        return alert(data.message || "Failed to remove player");
      }
      return res.json();
    })
    .then(() => loadMyTeam())
    .catch(err => console.error("Remove failed:", err));
}

// Escaping helpers to avoid XSS and injection in attributes
function escapeHtml(text) {
  if (!text && text !== 0) return "";
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

// For putting values into JS string args safely (simple)
function escapeForJs(text) {
  if (!text && text !== 0) return "";
  return String(text).replace(/\\/g, "\\\\").replace(/'/g, "\\'");
}

// Initial load
loadPlayers();
loadMyTeam();
