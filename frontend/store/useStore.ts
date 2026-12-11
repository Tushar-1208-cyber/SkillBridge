import { create } from 'zustand';
import { Socket } from 'socket.io-client';

interface User {
  id: string;
  email: string;
  username: string;
  fullName: string;
  bio?: string;
  avatarUrl?: string;
  location?: string;
  isVerified: boolean;
  creditBalance: number;
  avgRating: number;
  totalReviews: number;
  totalSessions: number;
  createdAt: string;
  skillsOffered?: any[];
  skillsWanted?: any[];
}

interface StoreState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  socket: Socket | null;
  notifications: any[];
  unreadNotificationsCount: number;
  
  // Actions
  setAuth: (user: User, token: string) => void;
  updateUser: (user: Partial<User>) => void;
  clearAuth: () => void;
  setSocket: (socket: Socket | null) => void;
  setNotifications: (notifications: any[]) => void;
  addNotification: (notification: any) => void;
  markNotificationReadInStore: (notificationId: string) => void;
  markAllNotificationsReadInStore: () => void;
}

export const useStore = create<StoreState>((set) => ({
  user: null,
  accessToken: null,
  isAuthenticated: false,
  socket: null,
  notifications: [],
  unreadNotificationsCount: 0,

  setAuth: (user, token) => set({
    user,
    accessToken: token,
    isAuthenticated: true,
  }),

  updateUser: (updatedFields) => set((state) => ({
    user: state.user ? { ...state.user, ...updatedFields } : null,
  })),

  clearAuth: () => {
    // Disconnect active socket if exists
    set((state) => {
      if (state.socket) {
        state.socket.disconnect();
      }
      return {
        user: null,
        accessToken: null,
        isAuthenticated: false,
        socket: null,
        notifications: [],
        unreadNotificationsCount: 0,
      };
    });
  },

  setSocket: (socket) => set({ socket }),

  setNotifications: (notifications) => set({
    notifications,
    unreadNotificationsCount: notifications.filter((n) => !n.isRead).length,
  }),

  addNotification: (notification) => set((state) => {
    const updated = [notification, ...state.notifications];
    return {
      notifications: updated,
      unreadNotificationsCount: state.unreadNotificationsCount + 1,
    };
  }),

  markNotificationReadInStore: (notificationId) => set((state) => {
    const updated = state.notifications.map((n) =>
      n.id === notificationId ? { ...n, isRead: true } : n
    );
    return {
      notifications: updated,
      unreadNotificationsCount: Math.max(0, state.unreadNotificationsCount - 1),
    };
  }),

  markAllNotificationsReadInStore: () => set((state) => {
    const updated = state.notifications.map((n) => ({ ...n, isRead: true }));
    return {
      notifications: updated,
      unreadNotificationsCount: 0,
    };
  }),
}));

export default useStore;
export type { User };
