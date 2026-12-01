export const MULTIPLAYER_AVATARS = Object.freeze([
  '🚀', '🏎️', '👾', '🔥', '🦊', '⚡', '🌙', '💎'
]);

export function getMultiplayerSocketUrl(location = globalThis.location) {
  const protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${protocol}//${location.host}/multiplayer`;
}

export class MultiplayerClient {
  constructor({
    url = getMultiplayerSocketUrl(),
    WebSocketConstructor = globalThis.WebSocket
  } = {}) {
    this.url = url;
    this.WebSocketConstructor = WebSocketConstructor;
    this.socket = null;
    this.connectPromise = null;
    this.listeners = new Map();
    this.room = null;
    this.playerId = null;
    this.race = null;
    this.roomRequestPending = false;
    this.reconnectTimer = null;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 3;
    this.isReconnecting = false;
    this.destroyed = false;
  }

  on(type, listener) {
    if (!this.listeners.has(type)) this.listeners.set(type, new Set());
    this.listeners.get(type).add(listener);
    return () => this.listeners.get(type)?.delete(listener);
  }

  emit(type, payload) {
    for (const listener of this.listeners.get(type) ?? []) {
      try {
        listener(payload);
      } catch (error) {
        console.error(`Multiplayer listener failed for "${type}".`, error);
      }
    }
  }

  connect() {
    this.destroyed = false;
    if (!this.WebSocketConstructor) {
      return Promise.reject(new Error('Este navegador no admite WebSocket.'));
    }
    if (this.socket?.readyState === this.WebSocketConstructor.OPEN) {
      return Promise.resolve();
    }
    if (this.connectPromise) return this.connectPromise;

    this.connectPromise = new Promise((resolve, reject) => {
      const socket = new this.WebSocketConstructor(this.url);
      this.socket = socket;
      let settled = false;
      let opened = false;
      const timeout = globalThis.setTimeout(() => {
        if (settled) return;
        settled = true;
        socket.close();
        reject(new Error(
          'No se pudo conectar al servidor de salas. Verifica que backend/service/server.mjs esté activo y que Vite reenvíe /multiplayer.'
        ));
      }, 8000);

      socket.addEventListener('open', () => {
        opened = true;
        if (!settled) {
          settled = true;
          globalThis.clearTimeout(timeout);
          resolve();
        }
        if (!this.isReconnecting) this.reconnectAttempts = 0;
        this.emit('connected');
        if (this.isReconnecting) {
          this.isReconnecting = false;
          this.emit('reconnected');
        }
      });
      socket.addEventListener('message', (event) => {
        let message;
        try {
          message = JSON.parse(event.data);
        } catch (error) {
          console.error('Received invalid multiplayer server message.', error);
          this.emit('error', {
            message: 'El servidor envió una respuesta inválida.'
          });
          return;
        }
        if (message.type === 'room:state') {
          this.room = message.room;
          this.playerId = message.playerId;
        } else if (message.type === 'room:left') {
          this.room = null;
          this.playerId = null;
        } else if (message.type === 'race:started') {
          this.race = message;
          if (this.room) {
            this.room = {
              ...this.room,
              status: 'racing',
              startAt: message.startAt,
              players: message.players,
              bots: message.bots,
              settings: {
                ...this.room.settings,
                trackId: message.trackId
              }
            };
          }
        }
        this.emit(message.type, message);
      });
      socket.addEventListener('error', () => {
        if (!settled) {
          settled = true;
          globalThis.clearTimeout(timeout);
          reject(new Error(
            'Falló la conexión WebSocket /multiplayer. Comprueba que el servicio esté escuchando en el puerto 4174.'
          ));
        }
      });
      socket.addEventListener('close', () => {
        globalThis.clearTimeout(timeout);
        this.connectPromise = null;
        if (this.socket === socket) this.socket = null;
        if (opened) {
          this.room = null;
          this.playerId = null;
          this.race = null;
        }
        if (!settled) {
          settled = true;
          reject(new Error(
            'El servidor de salas cerró la conexión WebSocket /multiplayer.'
          ));
        }
        if (opened && !this.destroyed) this.scheduleReconnect();
        this.emit('disconnected', { willReconnect: opened && !this.destroyed });
      });
    }).finally(() => {
      this.connectPromise = null;
    });

    return this.connectPromise;
  }

  scheduleReconnect() {
    if (this.destroyed || this.reconnectTimer || this.reconnectAttempts >= this.maxReconnectAttempts) {
      if (!this.destroyed && this.reconnectAttempts >= this.maxReconnectAttempts) {
        this.isReconnecting = false;
        this.emit('reconnect_failed');
      }
      return;
    }

    this.isReconnecting = true;
    this.reconnectAttempts += 1;
    const delay = Math.min(1000 * 2 ** (this.reconnectAttempts - 1), 8000);
    this.emit('reconnecting', { attempt: this.reconnectAttempts, delay });
    this.reconnectTimer = globalThis.setTimeout(() => {
      this.reconnectTimer = null;
      this.connect().catch(() => {
        // A failed dial may close before opening, so its close handler cannot
        // schedule the next attempt itself.
        this.scheduleReconnect();
      });
    }, delay);
  }

  async send(type, payload = {}) {
    await this.connect();
    if (this.socket?.readyState !== this.WebSocketConstructor.OPEN) {
      throw new Error('La conexión con la sala no está activa.');
    }
    this.socket.send(JSON.stringify({ type, ...payload }));
  }

  async requestRoom(type, payload) {
    try {
      await this.connect();
      if (this.roomRequestPending) {
        throw new Error('Ya hay una solicitud de sala en curso.');
      }
      if (this.socket?.readyState !== this.WebSocketConstructor.OPEN) {
        throw new Error('La conexión con la sala no está activa.');
      }

      this.roomRequestPending = true;
      const socket = this.socket;
      return await new Promise((resolve, reject) => {
        let settled = false;
        let timeout;
        let unsubscribeRoom = () => {};
        let unsubscribeError = () => {};
        let unsubscribeDisconnect = () => {};
        const cleanup = () => {
          globalThis.clearTimeout(timeout);
          unsubscribeRoom();
          unsubscribeError();
          unsubscribeDisconnect();
          this.roomRequestPending = false;
        };
        const finish = (callback, result) => {
          if (settled) return;
          settled = true;
          cleanup();
          callback(result);
        };

        unsubscribeRoom = this.on('room:state', (message) => {
          finish(resolve, message.room);
        });
        unsubscribeError = this.on('error', (message) => {
          finish(
            reject,
            new Error(message.message || 'El servidor rechazó la solicitud de sala.')
          );
        });
        unsubscribeDisconnect = this.on('disconnected', () => {
          finish(
            reject,
            new Error('La conexión se interrumpió. Espera a que se restablezca y vuelve a intentarlo.')
          );
        });
        timeout = globalThis.setTimeout(() => {
          finish(reject, new Error('El servidor no confirmó la solicitud de sala.'));
        }, 8000);

        try {
          socket.send(JSON.stringify({ type, ...payload }));
        } catch (error) {
          finish(
            reject,
            new Error(error?.message || 'No se pudo enviar la solicitud de sala.')
          );
        }
      });
    } catch (error) {
      throw new Error(
        error instanceof Error
          ? error.message
          : 'No se pudo completar la solicitud de sala.'
      );
    }
  }

  createRoom({ name, avatar, vehicleId, trackId, addBots }) {
    return this.requestRoom('room:create', {
      name, avatar, vehicleId, trackId, addBots
    });
  }

  joinRoom({ code, name, avatar, vehicleId }) {
    return this.requestRoom('room:join', {
      code: String(code).trim().toUpperCase(),
      name,
      avatar,
      vehicleId
    });
  }

  updateRoom({ trackId, addBots }) {
    return this.send('room:settings', { trackId, addBots });
  }

  startRace() {
    return this.send('race:start');
  }

  sendPlayerState(state) {
    if (this.socket?.readyState !== this.WebSocketConstructor.OPEN) return false;
    this.socket.send(JSON.stringify({ type: 'player:state', state }));
    return true;
  }

  leaveRoom() {
    if (this.socket?.readyState === this.WebSocketConstructor.OPEN) {
      this.socket.send(JSON.stringify({ type: 'room:leave' }));
    } else {
      this.room = null;
      this.playerId = null;
    }
    this.race = null;
  }

  destroy() {
    this.destroyed = true;
    globalThis.clearTimeout(this.reconnectTimer);
    this.reconnectTimer = null;
    this.isReconnecting = false;
    this.leaveRoom();
    this.socket?.close();
    this.socket = null;
    this.connectPromise = null;
    this.listeners.clear();
  }
}
