import { randomInt, randomUUID } from 'node:crypto';
import { WebSocketServer, WebSocket } from 'ws';

const ROOM_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const MAX_PLAYERS = 20;
const MAX_MESSAGE_BYTES = 64 * 1024;
const STATE_INTERVAL_MS = 40;
const TRACK_IDS = new Set([
  'neon-city',
  'cyber-desert',
  'plasma-circuit'
]);
const AVATAR_LIST = ['🚀', '🏎️', '👾', '🔥', '🦊', '⚡', '🌙', '💎'];
const AVATARS = new Set(AVATAR_LIST);
const VEHICLE_IDS = new Set([
  'neon-starter',
  'shadow-gt',
  'thunder-x',
  'phantom-rs',
  'cyber-beast',
  'nova-hyper'
]);
const BOT_NAMES = [
  'NOVA', 'BLAZE', 'VOLT', 'PIXEL', 'ECHO', 'RIFT', 'PULSE',
  'GLITCH', 'COMET', 'ONYX', 'VECTOR', 'FLUX', 'ORBIT', 'SPARK',
  'SHADOW', 'LASER', 'TURBO', 'NEBULA', 'APEX'
];

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function safeName(value) {
  return typeof value === 'string'
    ? value.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 16)
    : '';
}

function validAvatar(value) {
  return AVATARS.has(value) ||
    (typeof value === 'string' &&
      value.length <= 32_000 &&
      /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(value));
}

function publicPlayer(player, isHost) {
  return {
    id: player.id,
    name: player.name,
    avatar: player.avatar,
    vehicleId: player.vehicleId,
    isHost,
    isBot: false,
    ...(player.state ? { state: player.state } : {})
  };
}

function createBots(room) {
  if (!room.addBots) return [];
  const count = Math.max(0, MAX_PLAYERS - room.players.size);
  return Array.from({ length: count }, (_, index) => ({
    id: `bot-${index + 1}`,
    name: BOT_NAMES[index % BOT_NAMES.length],
    avatar: AVATAR_LIST[index % AVATAR_LIST.length],
    vehicleId: [...VEHICLE_IDS][index % VEHICLE_IDS.size],
    isHost: false,
    isBot: true,
    botIndex: index
  }));
}

export function createMultiplayerGateway(server, {
  allowedOrigins = new Set(),
  now = Date.now,
  random = randomInt
} = {}) {
  const rooms = new Map();
  const socketPlayers = new Map();
  const webSocketServer = new WebSocketServer({
    noServer: true,
    maxPayload: MAX_MESSAGE_BYTES,
    perMessageDeflate: false
  });

  const send = (socket, message) => {
    if (socket.readyState === WebSocket.OPEN) {
      try {
        socket.send(JSON.stringify(message), (error) => {
          // The peer can disappear after readyState was checked but before
          // this frame reaches the transport. ws reports that write failure
          // here; terminating lets the normal close handler remove the player.
          if (error && socket.readyState !== WebSocket.CLOSED) socket.terminate();
        });
      } catch (error) {
        if (error.code !== 'EPIPE' && error.code !== 'ERR_STREAM_DESTROYED') {
          console.error('Multiplayer WebSocket send error:', error.message);
        }
        if (socket.readyState !== WebSocket.CLOSED) socket.terminate();
      }
    }
  };

  const broadcast = (room, message) => {
    for (const player of room.players.values()) send(player.socket, message);
  };

  const roomState = (room, viewerId) => ({
    type: 'room:state',
    room: {
      code: room.code,
      hostId: room.hostId,
      status: room.status,
      settings: {
        trackId: room.trackId,
        addBots: room.addBots
      },
      playerCount: room.players.size,
      maxPlayers: MAX_PLAYERS,
      botsToAdd: room.status === 'waiting' && room.addBots
        ? MAX_PLAYERS - room.players.size
        : room.bots.length,
      players: [
        ...[...room.players.values()].map((player) =>
          publicPlayer(player, player.id === room.hostId)
        ),
        ...room.bots
      ],
      ...(room.status === 'racing' ? {
        startAt: room.startAt,
        bots: room.bots
      } : {})
    },
    playerId: viewerId
  });

  const sendRoomState = (room) => {
    for (const player of room.players.values()) {
      send(player.socket, roomState(room, player.id));
    }
  };

  const sendError = (socket, code, message) => {
    send(socket, { type: 'error', code, message });
  };

  const getRoomCode = () => {
    for (let attempt = 0; attempt < 100; attempt += 1) {
      let code = '';
      for (let index = 0; index < 5; index += 1) {
        code += ROOM_CODE_ALPHABET[random(ROOM_CODE_ALPHABET.length)];
      }
      if (!rooms.has(code)) return code;
    }
    throw new Error('Unable to allocate a unique room code.');
  };

  const detachPlayer = (socket, announce = true) => {
    const membership = socketPlayers.get(socket);
    if (!membership) return;
    socketPlayers.delete(socket);
    const room = rooms.get(membership.code);
    if (!room) return;
    room.players.delete(membership.playerId);
    if (room.players.size === 0) {
      rooms.delete(room.code);
      return;
    }
    if (room.hostId === membership.playerId) {
      room.hostId = room.players.keys().next().value;
    }
    if (announce) sendRoomState(room);
  };

  const joinRoom = (socket, room, profile) => {
    if (socketPlayers.has(socket)) {
      sendError(socket, 'already_in_room', 'Sal de tu sala actual antes de unirte a otra.');
      return;
    }
    if (room.status !== 'waiting') {
      sendError(socket, 'race_started', 'La carrera de esta sala ya comenzó.');
      return;
    }
    if (room.players.size >= MAX_PLAYERS) {
      sendError(socket, 'room_full', 'La sala ya alcanzó el límite de 20 jugadores.');
      return;
    }
    const player = {
      id: randomUUID(),
      socket,
      name: profile.name,
      avatar: profile.avatar,
      vehicleId: profile.vehicleId,
      lastStateAt: 0,
      state: null
    };
    if (room.players.size === 0) room.hostId = player.id;
    room.players.set(player.id, player);
    socketPlayers.set(socket, { code: room.code, playerId: player.id });
    sendRoomState(room);
  };

  const validateProfile = (message) => {
    const name = safeName(message.name);
    if (!name) return { error: 'Escribe un nombre de piloto.' };
    if (!validAvatar(message.avatar)) return { error: 'Selecciona un avatar válido.' };
    if (!VEHICLE_IDS.has(message.vehicleId)) {
      return { error: 'Selecciona un vehículo válido.' };
    }
    return { name, avatar: message.avatar, vehicleId: message.vehicleId };
  };

  const handleMessage = (socket, rawData) => {
    let message;
    try {
      message = JSON.parse(rawData.toString('utf8'));
    } catch {
      sendError(socket, 'invalid_json', 'El mensaje no contiene JSON válido.');
      return;
    }
    if (!isRecord(message) || typeof message.type !== 'string') {
      sendError(socket, 'invalid_message', 'El mensaje debe tener un tipo válido.');
      return;
    }

    if (message.type === 'room:create') {
      const profile = validateProfile(message);
      if (profile.error) {
        sendError(socket, 'invalid_profile', profile.error);
        return;
      }
      if (socketPlayers.has(socket)) {
        sendError(socket, 'already_in_room', 'Sal de tu sala actual antes de crear otra.');
        return;
      }
      const trackId = message.trackId ?? 'neon-city';
      if (!TRACK_IDS.has(trackId) || typeof message.addBots !== 'boolean') {
        sendError(socket, 'invalid_settings', 'La configuración de sala no es válida.');
        return;
      }
      const room = {
        code: getRoomCode(),
        hostId: null,
        players: new Map(),
        trackId,
        addBots: message.addBots,
        status: 'waiting',
        startAt: null,
        bots: []
      };
      rooms.set(room.code, room);
      joinRoom(socket, room, profile);
      return;
    }

    if (message.type === 'room:join') {
      const profile = validateProfile(message);
      if (profile.error) {
        sendError(socket, 'invalid_profile', profile.error);
        return;
      }
      const code = typeof message.code === 'string'
        ? message.code.trim().toUpperCase()
        : '';
      if (!/^[A-Z0-9]{5}$/.test(code)) {
        sendError(socket, 'invalid_code', 'El código debe tener 5 caracteres alfanuméricos.');
        return;
      }
      const room = rooms.get(code);
      if (!room) {
        sendError(socket, 'room_not_found', 'No existe una sala con ese código.');
        return;
      }
      joinRoom(socket, room, profile);
      return;
    }

    const membership = socketPlayers.get(socket);
    if (!membership) {
      sendError(socket, 'not_in_room', 'Primero crea o únete a una sala.');
      return;
    }
    const room = rooms.get(membership.code);
    const player = room?.players.get(membership.playerId);
    if (!room || !player) {
      socketPlayers.delete(socket);
      sendError(socket, 'room_not_found', 'La sala ya no está disponible.');
      return;
    }

    if (message.type === 'room:leave') {
      detachPlayer(socket);
      send(socket, { type: 'room:left' });
      return;
    }

    if (message.type === 'room:settings') {
      if (player.id !== room.hostId || room.status !== 'waiting') {
        sendError(socket, 'host_only', 'Solo el anfitrión puede cambiar la sala.');
        return;
      }
      if (!TRACK_IDS.has(message.trackId) ||
          typeof message.addBots !== 'boolean') {
        sendError(socket, 'invalid_settings', 'La configuración de sala no es válida.');
        return;
      }
      room.trackId = message.trackId;
      room.addBots = message.addBots;
      sendRoomState(room);
      return;
    }

    if (message.type === 'race:start') {
      if (player.id !== room.hostId || room.status !== 'waiting') {
        sendError(socket, 'host_only', 'Solo el anfitrión puede iniciar la carrera.');
        return;
      }
      room.status = 'racing';
      room.startAt = now() + 5000;
      room.bots = createBots(room);
      broadcast(room, {
        type: 'race:started',
        room: roomState(room, player.id).room,
        players: [...room.players.values()].map((entry) =>
          publicPlayer(entry, entry.id === room.hostId)
        ),
        startAt: room.startAt,
        serverNow: room.startAt - 5000,
        trackId: room.trackId,
        bots: room.bots
      });
      return;
    }

    if (message.type === 'player:state') {
      if (room.status !== 'racing') {
        sendError(socket, 'race_not_started', 'La carrera aún no comenzó.');
        return;
      }
      const state = message.state;
      if (!isRecord(state) ||
          !Number.isFinite(state.x) || Math.abs(state.x) > 100_000 ||
          !Number.isFinite(state.y) || Math.abs(state.y) > 100_000 ||
          !Number.isFinite(state.z) || Math.abs(state.z) > 100_000 ||
          !Number.isFinite(state.yaw) || Math.abs(state.yaw) > 1000 ||
          !Number.isFinite(state.speed) || Math.abs(state.speed) > 1000 ||
          !Number.isFinite(state.progress) ||
          state.progress < 0 || state.progress >= 1 ||
          !Number.isInteger(state.lap) || state.lap < 1 || state.lap > 5 ||
          typeof state.finished !== 'boolean') {
        sendError(socket, 'invalid_state', 'El estado de carrera no es válido.');
        return;
      }
      const timestamp = now();
      if (timestamp - player.lastStateAt < STATE_INTERVAL_MS) return;
      player.lastStateAt = timestamp;
      player.state = {
        x: state.x,
        y: state.y,
        z: state.z,
        yaw: state.yaw,
        speed: state.speed,
        progress: state.progress,
        lap: state.lap,
        finished: state.finished,
        updatedAt: timestamp
      };
      broadcast(room, {
        type: 'race:state',
        players: [...room.players.values()].map((entry) => ({
          id: entry.id,
          ...(entry.state ? { state: entry.state } : {})
        })).filter((entry) => entry.state),
        updatedAt: timestamp
      });
      return;
    }

    sendError(socket, 'unknown_message', 'Tipo de mensaje desconocido.');
  };

  webSocketServer.on('connection', (socket) => {
    socket.on('message', (data) => handleMessage(socket, data));
    socket.on('close', () => detachPlayer(socket));
    socket.on('error', (error) => {
      if (!['EPIPE', 'ECONNRESET', 'ERR_STREAM_DESTROYED'].includes(error.code)) {
        console.error('Multiplayer WebSocket error:', error.message);
      }
    });
  });

  server.on('upgrade', (request, socket, head) => {
    const url = new URL(request.url, 'http://localhost');
    if (url.pathname !== '/multiplayer') {
      socket.destroy();
      return;
    }
    const origin = request.headers.origin;
    if (origin) {
      let sameOrigin = false;
      try {
        sameOrigin = new URL(origin).host === request.headers.host;
      } catch {
        sameOrigin = false;
      }
      if (!sameOrigin && allowedOrigins.size && !allowedOrigins.has(origin)) {
        socket.write('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n');
        socket.destroy();
        return;
      }
    }
    webSocketServer.handleUpgrade(request, socket, head, (webSocket) => {
      webSocketServer.emit('connection', webSocket, request);
    });
  });

  return {
    get roomCount() {
      return rooms.size;
    },
    close() {
      for (const socket of webSocketServer.clients) socket.terminate();
      return new Promise((resolve) => {
        webSocketServer.close(() => resolve());
      });
    }
  };
}
