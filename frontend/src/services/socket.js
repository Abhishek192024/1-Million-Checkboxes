import { io } from 'socket.io-client';
import { API_URL } from '../utils/constants.js';

let socket;

export const getSocket = (token) => {
  if (socket) {
    socket.auth = { token };
    return socket;
  }
  socket = io(API_URL, {
    autoConnect: false,
    withCredentials: true,
    auth: { token },
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 500,
    reconnectionDelayMax: 3000
  });
  return socket;
};

export const disconnectSocket = () => {
  if (socket) socket.disconnect();
};
