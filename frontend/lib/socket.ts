import { io, Socket } from 'socket.io-client';
import { useStore } from '../store/useStore';
import toast from 'react-hot-toast';

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:5000';

let socketInstance: Socket | null = null;

export const initSocket = (token: string): Socket => {
  if (socketInstance && socketInstance.connected) {
    return socketInstance;
  }

  socketInstance = io(SOCKET_URL, {
    transports: ['websocket', 'polling'],
    withCredentials: true,
  });

  // Authenticate socket session
  socketInstance.emit('authenticate', { token });

  socketInstance.on('connect', () => {
    console.log('Socket connected successfully');
  });

  socketInstance.on('authenticated', ({ user }) => {
    console.log('Socket session authenticated for user:', user.username);
  });

  socketInstance.on('new_notification', (notification) => {
    // Add to Zustand list
    useStore.getState().addNotification(notification);
    // Show premium toast
    toast(notification.body, {
      icon: '🔔',
      style: {
        borderRadius: '12px',
        background: '#0F172A',
        color: '#FFFFFF',
      },
    });
  });

  socketInstance.on('credit_updated', (payload: { newBalance: number; change: number; reason: string }) => {
    // Dynamic balance updates
    useStore.getState().updateUser({ creditBalance: payload.newBalance });
    toast.success(`${payload.change > 0 ? '+' : ''}${payload.change} Credits! Reason: ${payload.reason}`, {
      icon: '🪙',
      duration: 4000,
    });
  });

  socketInstance.on('error', (err) => {
    console.error('Socket error event:', err.message);
  });

  useStore.getState().setSocket(socketInstance);
  return socketInstance;
};

export const getSocket = (): Socket | null => {
  return socketInstance;
};

export const disconnectSocket = () => {
  if (socketInstance) {
    socketInstance.disconnect();
    socketInstance = null;
    useStore.getState().setSocket(null);
  }
};
