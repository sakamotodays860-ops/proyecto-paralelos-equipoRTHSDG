import assert from 'node:assert/strict';
import test from 'node:test';
import { MultiplayerClient } from '../src/game/MultiplayerClient.js';

class FakeWebSocket {
  static OPEN = 1;

  constructor(url) {
    this.url = url;
    this.readyState = 0;
    this.listeners = new Map();
    queueMicrotask(() => {
      this.readyState = FakeWebSocket.OPEN;
      this.dispatch('open', {});
    });
  }

  addEventListener(type, listener) {
    const listeners = this.listeners.get(type) ?? new Set();
    listeners.add(listener);
    this.listeners.set(type, listeners);
  }

  dispatch(type, event) {
    for (const listener of this.listeners.get(type) ?? []) listener(event);
  }

  send(serialized) {
    const request = JSON.parse(serialized);
    queueMicrotask(() => {
      if (request.type === 'room:create') {
        this.dispatch('message', {
          data: JSON.stringify({
            type: 'room:state',
            playerId: 'host-1',
            room: { code: 'N8R9X', status: 'waiting' }
          })
        });
        return;
      }
      this.dispatch('message', {
        data: JSON.stringify({
          type: 'error',
          message: 'No existe una sala con ese código.'
        })
      });
    });
  }

  close() {
    this.readyState = 3;
    this.dispatch('close', {});
  }
}

test('createRoom resolves only after the server confirms the room state', async () => {
  const client = new MultiplayerClient({
    url: 'ws://localhost:5173/multiplayer',
    WebSocketConstructor: FakeWebSocket
  });

  try {
    const room = await client.createRoom({
      name: 'PILOT',
      avatar: '🚀',
      vehicleId: 'neon-starter',
      trackId: 'neon-city',
      addBots: true
    });
    assert.equal(room.code, 'N8R9X');
    assert.equal(client.room.code, 'N8R9X');
  } finally {
    client.destroy();
  }
});

test('joinRoom reports the server error instead of a false success', async () => {
  const client = new MultiplayerClient({
    url: 'ws://localhost:5173/multiplayer',
    WebSocketConstructor: FakeWebSocket
  });

  try {
    await assert.rejects(
      client.joinRoom({
        code: 'bad00',
        name: 'PILOT',
        avatar: '🚀',
        vehicleId: 'neon-starter'
      }),
      /No existe una sala/
    );
  } finally {
    client.destroy();
  }
});
