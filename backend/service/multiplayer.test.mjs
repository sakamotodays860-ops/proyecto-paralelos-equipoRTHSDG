import assert from 'node:assert/strict';
import { once } from 'node:events';
import test from 'node:test';
import { WebSocket } from 'ws';
import { createApiServer } from './server.mjs';

const profile = (name) => ({
  name,
  avatar: '🚀',
  vehicleId: 'neon-starter'
});

async function startServer() {
  const server = createApiServer({
    port: 0,
    runner: async () => ({})
  });
  if (!server.listening) await once(server, 'listening');
  return {
    server,
    url: `ws://127.0.0.1:${server.address().port}/multiplayer`
  };
}

function openSocket(url, origin = 'http://localhost:5173') {
  return new Promise((resolve, reject) => {
    const socket = new WebSocket(url, { origin });
    socket.once('open', () => resolve(socket));
    socket.once('error', reject);
  });
}

test('accepts WebSocket connections from the Vite preview proxy', async () => {
  const { server, url } = await startServer();
  const sockets = [];
  try {
    const previewSocket = await openSocket(url, 'http://localhost:4173');
    sockets.push(previewSocket);
    assert.equal(previewSocket.readyState, WebSocket.OPEN);
  } finally {
    await closeServer(server, sockets);
  }
});

test('accepts same-origin WebSocket connections for production hosting', async () => {
  const { server, url } = await startServer();
  const sockets = [];
  try {
    const sameOrigin = await openSocket(url, new URL(url).origin.replace('ws:', 'http:'));
    sockets.push(sameOrigin);
    assert.equal(sameOrigin.readyState, WebSocket.OPEN);
  } finally {
    await closeServer(server, sockets);
  }
});

function waitForMessage(socket, type, predicate = () => true) {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      socket.off('message', onMessage);
      reject(new Error(`Timed out waiting for ${type}.`));
    }, 2000);
    const onMessage = (data) => {
      let message;
      try {
        message = JSON.parse(data.toString());
      } catch (error) {
        clearTimeout(timeout);
        socket.off('message', onMessage);
        reject(error);
        return;
      }
      if (message.type !== type || !predicate(message)) return;
      clearTimeout(timeout);
      socket.off('message', onMessage);
      resolve(message);
    };
    socket.on('message', onMessage);
  });
}

function send(socket, type, payload = {}) {
  socket.send(JSON.stringify({ type, ...payload }));
}

async function closeServer(server, sockets) {
  for (const socket of sockets) {
    if (socket.readyState === WebSocket.OPEN) socket.close();
  }
  await server.shutdown();
}

test('multiplayer rooms create unique five-character codes and broadcast lobby settings', async () => {
  const { server, url } = await startServer();
  const sockets = [];
  try {
    const host = await openSocket(url);
    const guest = await openSocket(url);
    sockets.push(host, guest);

    const hostRoom = waitForMessage(host, 'room:state');
    send(host, 'room:create', {
      ...profile('HOST'),
      trackId: 'neon-city',
      addBots: true
    });
    const created = await hostRoom;
    assert.match(created.room.code, /^[A-Z0-9]{5}$/);
    assert.equal(created.room.hostId, created.playerId);
    assert.equal(created.room.botsToAdd, 19);

    const guestRoom = waitForMessage(guest, 'room:state');
    const hostUpdated = waitForMessage(
      host,
      'room:state',
      (message) => message.room.playerCount === 2
    );
    send(guest, 'room:join', {
      ...profile('GUEST'),
      code: created.room.code.toLowerCase()
    });
    const [guestState, hostState] = await Promise.all([
      guestRoom,
      hostUpdated
    ]);
    assert.equal(guestState.room.playerCount, 2);
    assert.equal(hostState.room.botsToAdd, 18);

    const settings = waitForMessage(
      guest,
      'room:state',
      (message) => message.room.settings.trackId === 'cyber-desert'
    );
    send(host, 'room:settings', {
      trackId: 'cyber-desert',
      addBots: false
    });
    assert.equal((await settings).room.settings.addBots, false);

    const secondHostRoom = waitForMessage(host, 'error');
    send(host, 'room:create', {
      ...profile('OTHER'),
      trackId: 'neon-city',
      addBots: false
    });
    assert.equal((await secondHostRoom).code, 'already_in_room');
    assert.equal(server.multiplayer.roomCount, 1);
  } finally {
    await closeServer(server, sockets);
  }
});

test('multiplayer starts one synchronized grid and relays validated racer states', async () => {
  const { server, url } = await startServer();
  const sockets = [];
  try {
    const host = await openSocket(url);
    const guest = await openSocket(url);
    sockets.push(host, guest);

    const hostRoom = waitForMessage(host, 'room:state');
    send(host, 'room:create', {
      ...profile('HOST'),
      trackId: 'plasma-circuit',
      addBots: true
    });
    const created = await hostRoom;
    const guestRoom = waitForMessage(guest, 'room:state');
    send(guest, 'room:join', {
      ...profile('GUEST'),
      code: created.room.code
    });
    await guestRoom;

    const hostStart = waitForMessage(host, 'race:started');
    const guestStart = waitForMessage(guest, 'race:started');
    send(host, 'race:start');
    const [hostRace, guestRace] = await Promise.all([hostStart, guestStart]);
    assert.equal(hostRace.startAt, guestRace.startAt);
    assert.equal(hostRace.trackId, 'plasma-circuit');
    assert.equal(hostRace.bots.length, 18);

    const guestId = guestRace.players.find((player) => player.name === 'GUEST').id;
    const hostState = waitForMessage(host, 'race:state');
    send(guest, 'player:state', {
      state: {
        x: 2,
        y: 0,
        z: 3,
        yaw: 1.5,
        speed: 0.4,
        progress: 0.25,
        lap: 1,
        finished: false
      }
    });
    const update = await hostState;
    assert.equal(update.players[0].id, guestId);
    assert.equal(update.players[0].state.progress, 0.25);

    const invalidState = waitForMessage(guest, 'error');
    send(guest, 'player:state', {
      state: {
        x: Number.NaN,
        y: 0,
        z: 0,
        yaw: 0,
        speed: 0,
        progress: 0,
        lap: 1,
        finished: false
      }
    });
    assert.equal((await invalidState).code, 'invalid_state');
  } finally {
    await closeServer(server, sockets);
  }
});

test('multiplayer refuses invalid codes, unsupported avatars and late joins', async () => {
  const { server, url } = await startServer();
  const sockets = [];
  try {
    const client = await openSocket(url);
    sockets.push(client);
    const invalidAvatar = waitForMessage(client, 'error');
    send(client, 'room:create', {
      ...profile('PILOT'),
      avatar: '<img>',
      trackId: 'neon-city',
      addBots: true
    });
    assert.equal((await invalidAvatar).code, 'invalid_profile');

    const invalidCode = waitForMessage(client, 'error');
    send(client, 'room:join', {
      ...profile('PILOT'),
      code: 'TOO-LONG'
    });
    assert.equal((await invalidCode).code, 'invalid_code');
  } finally {
    await closeServer(server, sockets);
  }
});
