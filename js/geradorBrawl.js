// =============================
// MODAL ÚNICO (BRAWLERS, TIMES, MODOS, BACKGROUND)
// =============================
const modal = document.querySelector(".modal");
const modalContent = document.querySelector(".modal-content");
const modalInfoTitle = document.querySelector(".modal-info h1");

// Fecha o modal ao clicar fora do modal-content
modal.addEventListener("click", function (e) {
  if (!modalContent.contains(e.target)) {
    modal.classList.add("hidden");
  }
});

let allChamps = {};
let allTeams = [];
let allModes = [];
let allBackgrounds = [];
let currentTarget = null;
let currentType = ""; // "champ", "team", "mode", "background"

// =============================
// CARREGAR DADOS
// =============================
async function loadChamps() {
  const res = await fetch("./assets/data/brawlers.json");
  allChamps = await res.json();
}
async function loadTeams() {
  const res = await fetch("./assets/data/brawl_times.json");
  const data = await res.json();
  allTeams = data.times || [];
}
async function loadModes() {
  const res = await fetch("./assets/data/brawl_modos.json");
  const data = await res.json();
  allModes = data.modos || [];
}
async function loadBackgrounds() {
  const res = await fetch("./assets/data/brawl_backgrounds.json");
  const data = await res.json();
  allBackgrounds = data.backgrounds || [];
}

loadChamps();
loadTeams();
loadModes();
loadBackgrounds();

// =============================
// BRAWLERS
// =============================
function getAllChampions() {
  const champs = Object.values(allChamps).flat();
  const unique = [];
  const seen = new Set();

  for (const champ of champs) {
    if (!seen.has(champ.name)) {
      seen.add(champ.name);
      unique.push(champ);
    }
  }
  return unique;
}

document.querySelectorAll(".card").forEach((card) => {
  card.addEventListener("click", () => {
    const searchInput = document.getElementById("searchInput");
    const championList = document.getElementById("championList");

    currentTarget = card;
    currentType = "champ";
    modalInfoTitle.innerText = "Escolha o brawler";

    const champs = getAllChampions();
    renderBrawlerList(champs, championList, card);

    modal.classList.remove("hidden");
    searchInput.value = "";
    searchInput.focus();

    searchInput.oninput = () => {
      const filtered = champs.filter((champ) =>
        champ.name.toLowerCase().includes(searchInput.value.toLowerCase())
      );
      renderBrawlerList(filtered, championList, card);
    };
  });
});

function renderBrawlerList(champs, listElement, card) {
  listElement.innerHTML = "";

  champs
    .sort((a, b) => a.name.localeCompare(b.name))
    .forEach((champ) => {
      const li = document.createElement("li");
      li.classList.add("modal-item");
      li.innerText = champ.name; // apenas nome, sem preview

      li.onclick = () => {
        card.classList.add("champion-selected");

        const brawlDiv = card.querySelector(".brawl");
        if (!brawlDiv) return;

        brawlDiv.innerHTML = "";
        const selectedImg = document.createElement("img");
        selectedImg.src = champ.image;
        selectedImg.alt = champ.name;
        selectedImg.style.width = "170px";
        selectedImg.style.height = "170px";
        brawlDiv.appendChild(selectedImg);

        const nameDiv = card.querySelector(".nome p");
        if (nameDiv) nameDiv.innerText = champ.name;

        modal.classList.add("hidden");
      };

      listElement.appendChild(li);
    });
}

// =============================
// TIMES
// =============================
document.querySelectorAll(".duelo-time").forEach((el) => {
  el.addEventListener("click", () => {
    currentTarget = el.querySelector("img");
    currentType = "team";
    modalInfoTitle.innerText = "Escolha o time";

    const searchInput = document.getElementById("searchInput");
    const championList = document.getElementById("championList");

    renderTeamList(allTeams, championList);

    modal.classList.remove("hidden");
    searchInput.value = "";
    searchInput.focus();

    searchInput.oninput = () => {
      const filtered = allTeams.filter((team) =>
        team.name.toLowerCase().includes(searchInput.value.toLowerCase())
      );
      renderTeamList(filtered, championList);
    };
  });
});

function renderTeamList(teams, listElement) {
  listElement.innerHTML = "";

  teams
    .sort((a, b) => a.name.localeCompare(b.name))
    .forEach((team) => {
      const li = document.createElement("li");
      li.classList.add("modal-item");
      li.innerText = team.name; // apenas texto, sem imagem

      li.onclick = () => {
        if (currentTarget) {
          currentTarget.src = team.image;
          currentTarget.style.width = "54px";
          currentTarget.style.height = "54px";
        }
        modal.classList.add("hidden");
      };

      listElement.appendChild(li);
    });
}

// =============================
// MODOS DE JOGO
// =============================
const modoGameDiv = document.querySelector(".mid-modo");
modoGameDiv.addEventListener("click", () => {
  currentTarget = modoGameDiv;
  currentType = "mode";
  modalInfoTitle.innerText = "Escolha o modo de jogo";

  const searchInput = document.getElementById("searchInput");
  const championList = document.getElementById("championList");

  renderModeList(allModes, championList);

  modal.classList.remove("hidden");
  searchInput.value = "";
  searchInput.focus();

  searchInput.oninput = () => {
    const filtered = allModes.filter((mode) =>
      mode.name.toLowerCase().includes(searchInput.value.toLowerCase())
    );
    renderModeList(filtered, championList);
  };
});

function renderModeList(modes, listElement) {
  listElement.innerHTML = "";

  modes
    .sort((a, b) => a.name.localeCompare(b.name))
    .forEach((mode) => {
      const li = document.createElement("li");
      li.classList.add("modal-item");
      li.innerText = mode.name; // apenas texto, sem preview

      li.onclick = () => {
        if (currentTarget) {
          const modoImg = currentTarget.querySelector(".modo-game img");
          const modoNome = currentTarget.querySelector(".modo-nome h1");
          if (modoImg) {
            modoImg.src = mode.image;
            modoImg.style.width = "48px";
            modoImg.style.height = "48px";
          }
          if (modoNome) modoNome.innerText = mode.name;
        }
        modal.classList.add("hidden");
      };

      listElement.appendChild(li);
    });
}

// =============================
// BACKGROUND (CLIQUE NO CANTO SUPERIOR ESQUERDO)
// =============================
const brawlContainer = document.querySelector(".brawl-container");
brawlContainer.addEventListener("click", (e) => {
  const rect = brawlContainer.getBoundingClientRect();
  const clickX = e.clientX - rect.left;
  const clickY = e.clientY - rect.top;

  if (clickX <= 100 && clickY <= 100) {
    currentTarget = brawlContainer;
    currentType = "background";
    modalInfoTitle.innerText = "Escolha o background";

    const searchInput = document.getElementById("searchInput");
    const championList = document.getElementById("championList");

    renderBackgroundList(allBackgrounds, championList);

    modal.classList.remove("hidden");
    searchInput.value = "";
    searchInput.focus();

    searchInput.oninput = () => {
      const filtered = allBackgrounds.filter((bg) =>
        bg.name.toLowerCase().includes(searchInput.value.toLowerCase())
      );
      renderBackgroundList(filtered, championList);
    };
  }
});

function renderBackgroundList(backgrounds, listElement) {
  listElement.innerHTML = "";

  backgrounds
    .sort((a, b) => a.name.localeCompare(b.name))
    .forEach((bg) => {
      const li = document.createElement("li");
      li.classList.add("modal-item");

      // apenas background tem imagem preview
      const img = document.createElement("img");
      img.src = bg.image;
      img.alt = bg.name;
      img.style.width = "100px";
      img.style.height = "70px";
      img.style.objectFit = "cover";
      img.style.borderRadius = "8px";
      const span = document.createElement("span");
      span.innerText = bg.name;
      span.style.color = "var(--col-wh)";
      span.style.fontSize = "12px";

      li.appendChild(img);
      li.appendChild(span);

      li.onclick = () => {
        if (currentTarget) {
          currentTarget.style.backgroundImage = `url('${bg.image}')`;
          currentTarget.style.backgroundSize = "cover";
          currentTarget.style.backgroundPosition = "center";
        }
        modal.classList.add("hidden");
      };

      listElement.appendChild(li);
    });
}

// =============================
// GERAR IMAGEM FINAL
// =============================
document
  .querySelector(".button-container")
  .addEventListener("click", async () => {
    const container = document.querySelector(".brawl-container");

    if (!container) {
      alert("Erro: não encontrei o container para gerar a imagem.");
      return;
    }

    const leftBrawlers = document.querySelectorAll(".brawlers.left .card img");
    const rightBrawlers = document.querySelectorAll(
      ".brawlers.right .card img"
    );
    const timeImgs = document.querySelectorAll(".duelo-time img");
    const modoImg = document.querySelector(".modo-game img");

    if (leftBrawlers.length < 3)
      return alert("Selecione os 3 brawlers do time da esquerda!");
    if (rightBrawlers.length < 3)
      return alert("Selecione os 3 brawlers do time da direita!");
    if (timeImgs.length < 2 || !timeImgs[0].src || !timeImgs[1].src)
      return alert("Selecione os 2 times!");
    if (!modoImg.src || modoImg.src.includes("default.png"))
      return alert("Selecione o modo de jogo!");

    const canvasTemp = await html2canvas(container, {
      useCORS: true,
      allowTaint: true,
      backgroundColor: null,
      scale: 2,
    });

    const finalCanvas = document.createElement("canvas");
    finalCanvas.width = 1920;
    finalCanvas.height = 1080;
    const ctx = finalCanvas.getContext("2d");

    ctx.fillStyle = "var(--col-bk)";
    ctx.fillRect(0, 0, finalCanvas.width, finalCanvas.height);

    const scaleX = finalCanvas.width / canvasTemp.width;
    const scaleY = finalCanvas.height / canvasTemp.height;
    const scale = Math.min(scaleX, scaleY);

    const newWidth = canvasTemp.width * scale;
    const newHeight = canvasTemp.height * scale;

    const offsetX = (finalCanvas.width - newWidth) / 2;
    const offsetY = (finalCanvas.height - newHeight) / 2;

    ctx.drawImage(canvasTemp, offsetX, offsetY, newWidth, newHeight);

    const dataURL = finalCanvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.href = dataURL;
    link.download = "BRAWL_DRAFT.png";
    link.click();
  });
