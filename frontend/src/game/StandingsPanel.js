export class StandingsPanel {
  constructor(container = document.getElementById('ui-container')) {
    this.container = container;
    this.element = document.createElement('section');
    this.element.className = 'standings-panel';
    this.element.setAttribute('aria-label', 'Clasificación de carrera');
    this.element.innerHTML = `
      <h2>🏆 CLASIFICACIÓN</h2>
      <ol class="standings-list"></ol>
      <p class="standings-player-position"></p>
    `;

    this.list = this.element.querySelector('.standings-list');
    this.playerPosition = this.element.querySelector(
      '.standings-player-position'
    );

    if (this.container) {
      this.container.appendChild(this.element);
    }
  }

  update(standings) {
    if (!this.list || !this.playerPosition) return;

    const fragment = document.createDocumentFragment();
    for (const participant of standings) {
      const row = document.createElement('li');
      row.className = participant.id === 'player' ? 'is-player' : '';
      row.style.setProperty('--participant-color', participant.color);
      const rank = document.createElement('span');
      rank.className = 'standings-rank';
      rank.textContent = `${participant.position}.`;
      const name = document.createElement('span');
      name.className = 'standings-name';
      name.textContent = participant.name;
      const status = document.createElement('span');
      status.className = 'standings-status';
      status.textContent = participant.finished ? 'FINALIZADO' : 'EN CARRERA';
      row.append(rank, name, status);
      fragment.append(row);
    }
    this.list.replaceChildren(fragment);

    const player = standings.find(
      (participant) => participant.id === 'player'
    );

    if (player) {
      this.playerPosition.textContent =
        `TU POSICIÓN: ${player.position}.º / ${standings.length}`;
    }
  }

  destroy() {
    this.element.remove();
    this.container = null;
  }
}

export class OnlineRaceHud {
  constructor(element = document.getElementById('onlineRaceHud')) {
    this.element = element;
    this.cards = new Map();
    this.element?.removeAttribute('hidden');
  }

  update(participants) {
    if (!this.element) return;
    const fragment = document.createDocumentFragment();
    const activeIds = new Set();
    participants.forEach((participant, index) => {
      const id = participant.id ?? `racer-${index}`;
      activeIds.add(id);
      let card = this.cards.get(id);
      if (!card) {
        card = document.createElement('div');
        card.className = 'online-racer-card';
        card.positionElement = document.createElement('strong');
        card.positionElement.className = 'online-racer-position';
        card.avatarElement = document.createElement('span');
        card.avatarElement.className = 'online-racer-avatar';
        card.nameElement = document.createElement('span');
        card.nameElement.className = 'online-racer-name';
        card.append(
          card.positionElement,
          card.avatarElement,
          card.nameElement
        );
        this.cards.set(id, card);
      }
      card.classList.toggle('is-local', Boolean(participant.isLocal));
      card.positionElement.textContent = `P${index + 1}`;
      card.nameElement.textContent = participant.name;
      const avatarValue = participant.avatar || '🏎️';
      if (card.avatarValue !== avatarValue) {
        card.avatarElement.replaceChildren();
        if (typeof avatarValue === 'string' &&
            /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(avatarValue) &&
            avatarValue.length <= 32_000) {
          const image = document.createElement('img');
          image.src = avatarValue;
          image.alt = `Foto de ${participant.name}`;
          card.avatarElement.append(image);
        } else {
          card.avatarElement.textContent = avatarValue;
        }
        card.avatarValue = avatarValue;
      }
      const image = card.avatarElement.querySelector('img');
      if (image) image.alt = `Foto de ${participant.name}`;
      fragment.append(card);
    });
    for (const [id, card] of this.cards) {
      if (activeIds.has(id)) continue;
      this.cards.delete(id);
      card.remove();
    }
    this.element.replaceChildren(fragment);
  }

  destroy() {
    this.element?.replaceChildren();
    this.element?.setAttribute('hidden', '');
    this.cards.clear();
    this.element = null;
  }
}
