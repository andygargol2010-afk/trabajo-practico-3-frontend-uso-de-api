const API = "https://api.chess.com/pub/player/";
const form = document.getElementById("form");
const estado = document.getElementById("estado");
const tabla = document.getElementById("tabla");
const tbody = tabla.querySelector("tbody");
const DRAWS = ["agreed", "repetition", "stalemate", "insufficient", "50move", "timevsinsufficient"];

async function getJSON(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(res.status === 404 ? "Usuario no encontrado" : "Error " + res.status);
  return res.json();
}

function resultado(g, user) {
  const soyBlancas = g.white.username.toLowerCase() === user;
  const yo = soyBlancas ? g.white : g.black;
  if (yo.result === "win") return ["Victoria", "win"];
  if (DRAWS.includes(yo.result)) return ["Tablas", "draw"];
  return ["Derrota", "loss"];
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const user = document.getElementById("user").value.trim().toLowerCase();
  tabla.hidden = true;
  tbody.innerHTML = "";
  estado.textContent = "Cargando...";
  try {
    const { archives } = await getJSON(`${API}${user}/games/archives`);
    if (!archives.length) throw new Error("El usuario no tiene partidas");
    let games = [];
    // recorre los meses de más nuevo a más viejo hasta juntar 10 partidas
    for (let i = archives.length - 1; i >= 0 && games.length < 10; i--) {
      const data = await getJSON(archives[i]);
      games = games.concat(data.games.reverse());
    }
    games.slice(0, 10).forEach((g) => {
      const [txt, cls] = resultado(g, user);
      const fecha = new Date(g.end_time * 1000).toLocaleDateString("es-AR");
      const tr = document.createElement("tr");
      tr.innerHTML = "<td>" + fecha + "</td><td>" + g.time_class + "</td>" +
        "<td>" + g.white.username + " (" + g.white.rating + ")</td>" +
        "<td>" + g.black.username + " (" + g.black.rating + ")</td>" +
        '<td class="' + cls + '">' + txt + "</td>" +
        '<td><a href="' + g.url + '" target="_blank" rel="noopener">Ver</a></td>';
      tbody.appendChild(tr);
    });
    estado.textContent = "";
    tabla.hidden = false;
  } catch (err) {
    estado.textContent = err.message;
  }
});
