// Seleciona o modal e o conteúdo interno
const modal = document.querySelector(".modal");
const modalContent = document.querySelector(".modal-content");

// Fecha o modal ao clicar fora do modal-content
modal.addEventListener("click", function (e) {
  if (!modalContent.contains(e.target)) {
    modal.classList.add("hidden");
  }
});

let allChamps = {};
let currentCard = null;

async function loadChampions() {
  const res = await fetch("./assets/data/champions.json");
  const data = await res.json();
  allChamps = data;
}

loadChampions();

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

function filterByRole(role) {
  return allChamps[role.toLowerCase()] || [];
}

document.querySelectorAll(".card").forEach((card) => {
  card.addEventListener("click", () => {
    const modal = document.getElementById("championModal");
    const searchInput = document.getElementById("searchInput");
    const championList = document.getElementById("championList");

    let champs = getAllChampions();
    let currentChamps = champs;

    currentCard = card;

    renderChampionList(champs, championList, card, modal);

    modal.classList.remove("hidden");
    searchInput.value = "";
    searchInput.focus();

    searchInput.oninput = () => {
      const filtered = currentChamps.filter((champ) =>
        champ.name.toLowerCase().includes(searchInput.value.toLowerCase()),
      );
      renderChampionList(filtered, championList, card, modal);
    };

    document.querySelectorAll(".roles-lol img").forEach((icon) => {
      icon.onclick = () => {
        const alt = icon.alt.toLowerCase();

        if (icon.classList.contains("all-roles") || alt.includes("todos")) {
          currentChamps = getAllChampions();
          renderChampionList(currentChamps, championList, currentCard, modal);
          return;
        }

        const role = alt.includes("top")
          ? "top"
          : alt.includes("jungle")
            ? "jungle"
            : alt.includes("mid")
              ? "mid"
              : alt.includes("adc")
                ? "adc"
                : alt.includes("support")
                  ? "support"
                  : "";

        if (!role) return;

        currentChamps = filterByRole(role);
        renderChampionList(currentChamps, championList, currentCard, modal);
      };
    });
  });
});

function renderChampionList(champs, listElement, card, modal) {
  listElement.innerHTML = "";

  const playerNames = {
    card1: "Xyno",
    card2: "YoungJae",
    card3: "Envy",
    card4: "Bull",
    card5: "Redbert",
  };

  champs
    .sort((a, b) => a.name.localeCompare(b.name))
    .forEach((champ) => {
      const li = document.createElement("li");
      li.innerText = champ.name;

      li.onclick = () => {
        card.style.backgroundImage = `url(${champ.image})`;
        card.classList.add("champion-selected");
        card.innerText = "";

        const oldInfo = card.querySelector(".role-info");
        if (oldInfo) oldInfo.remove();

        const roleInfo = document.createElement("div");
        roleInfo.className = "role-info h-regular2 col-wh";

        const role = card.dataset.role.toLowerCase();

        const img = document.createElement("img");
        img.src = `./assets/img/roles/role-${role}.webp`;
        img.alt = role;
        img.width = 24;
        img.height = 24;

        const name = document.createElement("p");
        const cardId = card.id;
        name.innerText = playerNames[cardId] || champ.name;

        roleInfo.appendChild(img);
        roleInfo.appendChild(name);
        card.appendChild(roleInfo);

        modal.classList.add("hidden");
      };

      listElement.appendChild(li);
    });
}

document
  .querySelector(".button-container")
  .addEventListener("click", async () => {
    const cards = document.querySelectorAll(".card.champion-selected");

    if (cards.length < 5) {
      alert("Selecione todos os 5 campeões antes de gerar a imagem.");
      return;
    }

    const canvas = document.createElement("canvas");
    canvas.width = 1920;
    canvas.height = 1080;
    const ctx = canvas.getContext("2d");

    const playerNames = {
      card1: "Xyno",
      card2: "YoungJae",
      card3: "Envy",
      card4: "Bull",
      card5: "Redbert",
    };

    const slotWidth = 384;
    const slotHeight = 1080;

    // --- LOOP PRINCIPAL (Imagens, Borda Base e Texto) ---
    for (let i = 0; i < 5; i++) {
      const card = cards[i];
      const style = getComputedStyle(card);
      const bgImage = style.backgroundImage;

      const urlMatch = bgImage.match(/url\("?(.+?)"?\)/);
      if (!urlMatch) continue;
      const imageUrl = urlMatch[1];

      const img = new Image();
      img.crossOrigin = "anonymous";
      img.src = imageUrl;

      // 1. Desenha a imagem do campeão
      await new Promise((resolve) => {
        img.onload = () => {
          const imgRatio = img.width / img.height;
          const slotRatio = slotWidth / slotHeight;

          let srcX = 0,
            srcY = 0,
            srcWidth = img.width,
            srcHeight = img.height;

          if (imgRatio > slotRatio) {
            const newWidth = img.height * slotRatio;
            srcX = (img.width - newWidth) / 2;
            srcWidth = newWidth;
          } else {
            const newHeight = img.width / slotRatio;
            srcY = (img.height - newHeight) / 2;
            srcHeight = newHeight;
          }

          ctx.drawImage(
            img,
            srcX,
            srcY,
            srcWidth,
            srcHeight,
            i * slotWidth,
            0,
            slotWidth,
            slotHeight,
          );

          resolve();
        };
      });

      // 2. Desenha a Borda Base Interna
      ctx.lineWidth = 10;
      ctx.strokeStyle = "#000405";
      ctx.strokeRect(i * slotWidth + 5, 5, slotWidth - 10, slotHeight - 10);

      // 3. Configuração do Texto
      const playerName = playerNames[card.id] || "";

      ctx.save();

      ctx.font = "bold 4rem Space Grotesk";
      ctx.fillStyle = "#ffffff";

      const xPos = i * slotWidth + slotWidth - 40;
      const yPos = 1020;

      ctx.translate(xPos, yPos);
      ctx.rotate(-Math.PI / 2);
      ctx.textAlign = "left";

      ctx.fillText(playerName, 0, 0);

      ctx.restore();
    }

    // --- CORREÇÃO DAS BORDAS EXTERNAS (MOLDURA COMPLETA) ---
    // Desenha linhas de 20px nas extremidades para igualar as divisórias internas

    ctx.lineWidth = 20;
    ctx.strokeStyle = "#000405";

    // 1. Ponta Esquerda (Vertical)
    ctx.beginPath();
    ctx.moveTo(10, 0);
    ctx.lineTo(10, 1080);
    ctx.stroke();

    // 2. Ponta Direita (Vertical)
    ctx.beginPath();
    ctx.moveTo(1910, 0);
    ctx.lineTo(1910, 1080);
    ctx.stroke();

    // 3. Ponta Superior (Horizontal) - Novo
    // Centro em y=10 para cobrir de 0 a 20px
    ctx.beginPath();
    ctx.moveTo(0, 10);
    ctx.lineTo(1920, 10);
    ctx.stroke();

    // 4. Ponta Inferior (Horizontal) - Novo
    // Centro em y=1070 para cobrir de 1060 a 1080px
    ctx.beginPath();
    ctx.moveTo(0, 1070);
    ctx.lineTo(1920, 1070);
    ctx.stroke();

    // --- FINALIZA E BAIXA ---
    const dataURL = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.href = dataURL;
    link.download = "LOL_DRAFT.png";
    link.click();
  });
