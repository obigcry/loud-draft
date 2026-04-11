// Seleciona o modal e o conteúdo interno
const modal = document.querySelector(".modal");
const modalContent = document.querySelector(".modal-content");

// Fecha o modal ao clicar fora do modal-content
modal.addEventListener("click", function (e) {
  if (!modalContent.contains(e.target)) {
    modal.classList.add("hidden");
  }
});

let allAgents = {};
let currentCard = null;

async function loadAgents() {
  const res = await fetch("./assets/data/agents.json");
  const data = await res.json();
  allAgents = data;
}

loadAgents();

function getAllAgents() {
  const agents = Object.values(allAgents).flat();
  const unique = [];
  const seen = new Set();

  for (const agent of agents) {
    if (!seen.has(agent.name)) {
      seen.add(agent.name);
      unique.push(agent);
    }
  }
  return unique;
}

function filterByRole(role) {
  return allAgents[role.toLowerCase()] || [];
}

document.querySelectorAll(".card").forEach((card) => {
  card.addEventListener("click", () => {
    const modal = document.getElementById("agentModal");
    const searchInput = document.getElementById("searchInput");
    const agentList = document.getElementById("agentList");

    let agents = getAllAgents();
    let currentAgents = agents;

    currentCard = card;

    renderAgentList(agents, agentList, card, modal);

    modal.classList.remove("hidden");
    searchInput.value = "";
    searchInput.focus();

    searchInput.oninput = () => {
      const filtered = currentAgents.filter((agent) =>
        agent.name.toLowerCase().includes(searchInput.value.toLowerCase()),
      );
      renderAgentList(filtered, agentList, card, modal);
    };

    document.querySelectorAll(".roles-valorant img").forEach((icon) => {
      icon.onclick = () => {
        const alt = icon.alt.toLowerCase();

        if (
          icon.classList.contains("all-roles") ||
          alt.includes("todos") ||
          alt.includes("flex")
        ) {
          currentAgents = getAllAgents();
          renderAgentList(currentAgents, agentList, currentCard, modal);
          return;
        }

        const role = alt.includes("controlador")
          ? "controlador"
          : alt.includes("iniciador")
            ? "iniciador"
            : alt.includes("flex")
              ? "flex"
              : alt.includes("sentinela")
                ? "sentinela"
                : alt.includes("duelista")
                  ? "duelista"
                  : "";

        if (!role) return;

        currentAgents = filterByRole(role);
        renderAgentList(currentAgents, agentList, currentCard, modal);
      };
    });
  });
});

function renderAgentList(agents, listElement, card, modal) {
  listElement.innerHTML = "";

  const playerNames = {
    card1: "erde",
    card2: "cauanzin",
    card3: "Darker",
    card4: "lukxo",
    card5: "Virtyy",
  };

  agents
    .sort((a, b) => a.name.localeCompare(b.name))
    .forEach((agent) => {
      const li = document.createElement("li");
      li.innerText = agent.name;

      li.onclick = () => {
        card.style.backgroundImage = `url(${agent.image})`;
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
        name.innerText = playerNames[cardId] || agent.name;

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
      alert("Selecione todos os 5 agentes antes de gerar a imagem.");
      return;
    }

    const canvas = document.createElement("canvas");
    canvas.width = 1920;
    canvas.height = 1080;
    const ctx = canvas.getContext("2d");

    const playerNames = {
      card1: "erde",
      card2: "cauanzin",
      card3: "Darker",
      card4: "lukxo",
      card5: "Virtyy",
    };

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

      await new Promise((resolve) => {
        img.onload = () => {
          const slotWidth = 384;
          const slotHeight = 1080;

          // AJUSTE DE CORES: Alternando entre #181818 (pares) e #242424 (ímpares)
          const bgColor = i % 2 === 0 ? "#101010" : "#181818";

          ctx.fillStyle = bgColor;
          ctx.fillRect(i * slotWidth, 0, slotWidth, slotHeight);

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
        img.onerror = () => {
          console.error("Erro ao carregar imagem: ", imageUrl);
          resolve();
        };
      });

      // Lógica do Texto (Mantendo fonte grande e sem ícones)
      const playerName = playerNames[card.id] || "";
      const fontSize = 48;
      const padding = 50;
      const bgHeight = fontSize + padding * 2;

      const centerX = i * 384 + 384 / 2;
      const bgY = 1080 - bgHeight;

      // Barra inferior translúcida
      ctx.fillStyle = "rgba(0, 0, 0, 0.8)";
      ctx.fillRect(i * 384, bgY, 384, bgHeight);

      // Texto
      ctx.font = `bold ${fontSize}px Space Grotesk, sans-serif`;
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      ctx.fillText(playerName, centerX, bgY + bgHeight / 2);

      // --- NOVA LÓGICA DA BORDA ---
      // Desenha a borda de 4px na cor #101010 a partir da segunda imagem (índice > 0)
      if (i > 0) {
        ctx.fillStyle = "#101010";
        // O X é posicionado em (i * 384) menos 2px para que a borda fique perfeitamente no centro da divisão.
        ctx.fillRect(i * 384 - 2, 0, 4, 1080);
      }
    }

    const dataURL = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.href = dataURL;
    link.download = "VALORANT_DRAFT.png";
    link.click();
  });
