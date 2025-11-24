import { io, Socket } from 'socket.io-client';
import { Task } from './types';

const SOCKET_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

let socket: Socket | null = null;

export const connectSocket = (token: string): Socket => {
  if (socket?.connected) {
    return socket;
  }

  socket = io(`${SOCKET_URL}/tasks`, {
    auth: {
      token,
    },
    transports: ['websocket', 'polling'],
  });

  socket.on('connect', () => {
    console.log('Socket connected:', socket?.id);
  });

  socket.on('disconnect', () => {
    console.log('Socket disconnected');
  });

  socket.on('connect_error', (error) => {
    console.error('Socket connection error:', error);
  });

  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export const getSocket = (): Socket | null => {
  return socket;
};

// Task Events
export interface SocketTaskEvents {
  'task:created': (task: Task & { version: number }) => void;
  'task:updated': (task: Task & { version: number }) => void;
  'task:deleted': (data: { id: string }) => void;
  'task:conflict': (data: {
    taskId: string;
    attemptedVersion: number;
    currentVersion: number;
    currentTask: Task & { version: number };
  }) => void;
}

// Presence Events
export interface SocketPresenceEvents {
  'presence:online': (data: {
    userId: string;
    userName: string;
    onlineUsers: number;
  }) => void;
  'presence:offline': (data: { userId: string; onlineUsers: number }) => void;
}

// Viewing Events
export interface SocketViewingEvents {
  'task:viewing:started': (data: {
    userId: string;
    userName: string;
    viewers: Array<{ userId: string; userName: string }>;
  }) => void;
  'task:viewing:stopped': (data: {
    userId: string;
    userName: string;
  }) => void;
}

// Collaborative Editing Events
export interface SocketEditingEvents {
  'task:editing:user:started': (data: {
    userId: string;
    userName: string;
  }) => void;
  'task:editing:user:stopped': (data: {
    userId: string;
    userName: string;
  }) => void;
  'task:editing:cursor:update': (data: {
    userId: string;
    userName: string;
    position: number;
  }) => void;
  'task:editing:content:update': (data: {
    userId: string;
    userName: string;
    content: string;
  }) => void;
}

// Notification Events
export interface SocketNotificationEvents {
  notification: (data: {
    id: string;
    type: string;
    payload: Record<string, any>;
  }) => void;
}

export type AllSocketEvents = SocketTaskEvents &
  SocketPresenceEvents &
  SocketViewingEvents &
  SocketNotificationEvents &
  SocketEditingEvents;

export const onTaskEvent = <K extends keyof SocketTaskEvents>(
  event: K,
  callback: SocketTaskEvents[K],
) => {
  if (socket) {
    socket.on(event, callback as any);
  }
};

export const offTaskEvent = <K extends keyof SocketTaskEvents>(
  event: K,
  callback: SocketTaskEvents[K],
) => {
  if (socket) {
    socket.off(event, callback as any);
  }
};

export const onPresenceEvent = <K extends keyof SocketPresenceEvents>(
  event: K,
  callback: SocketPresenceEvents[K],
) => {
  if (socket) {
    socket.on(event, callback as any);
  }
};

export const offPresenceEvent = <K extends keyof SocketPresenceEvents>(
  event: K,
  callback: SocketPresenceEvents[K],
) => {
  if (socket) {
    socket.off(event, callback as any);
  }
};

export const onViewingEvent = <K extends keyof SocketViewingEvents>(
  event: K,
  callback: SocketViewingEvents[K],
) => {
  if (socket) {
    socket.on(event, callback as any);
  }
};

export const offViewingEvent = <K extends keyof SocketViewingEvents>(
  event: K,
  callback: SocketViewingEvents[K],
) => {
  if (socket) {
    socket.off(event, callback as any);
  }
};

export const onNotificationEvent = <K extends keyof SocketNotificationEvents>(
  event: K,
  callback: SocketNotificationEvents[K],
) => {
  if (socket) {
    socket.on(event, callback as any);
  }
};

export const offNotificationEvent = <K extends keyof SocketNotificationEvents>(
  event: K,
  callback: SocketNotificationEvents[K],
) => {
  if (socket) {
    socket.off(event, callback as any);
  }
};

export const onEditingEvent = <K extends keyof SocketEditingEvents>(
  event: K,
  callback: SocketEditingEvents[K],
) => {
  if (socket) {
    socket.on(event, callback as any);
  }
};

export const offEditingEvent = <K extends keyof SocketEditingEvents>(
  event: K,
  callback: SocketEditingEvents[K],
) => {
  if (socket) {
    socket.off(event, callback as any);
  }
};

// Collaborative Editing Actions
export const startEditingTask = (taskId: string): Promise<any> => {
  return new Promise((resolve, reject) => {
    if (!socket) {
      reject(new Error('Socket not connected'));
      return;
    }
    socket.emit('task:editing:start', { taskId }, (response: any) => {
      if (response.error) {
        reject(new Error(response.error));
      } else {
        resolve(response);
      }
    });
  });
};

export const stopEditingTask = (taskId: string): Promise<any> => {
  return new Promise((resolve, reject) => {
    if (!socket) {
      reject(new Error('Socket not connected'));
      return;
    }
    socket.emit('task:editing:stop', { taskId }, (response: any) => {
      if (response.error) {
        reject(new Error(response.error));
      } else {
        resolve(response);
      }
    });
  });
};

export const updateCursorPosition = (
  taskId: string,
  position: number,
): Promise<any> => {
  return new Promise((resolve, reject) => {
    if (!socket) {
      reject(new Error('Socket not connected'));
      return;
    }
    socket.emit('task:editing:cursor', { taskId, position }, (response: any) => {
      if (response.error) {
        reject(new Error(response.error));
      } else {
        resolve(response);
      }
    });
  });
};

export const updateContent = (
  taskId: string,
  content: string,
): Promise<any> => {
  return new Promise((resolve, reject) => {
    if (!socket) {
      reject(new Error('Socket not connected'));
      return;
    }
    socket.emit('task:editing:content', { taskId, content }, (response: any) => {
      if (response.error) {
        reject(new Error(response.error));
      } else {
        resolve(response);
      }
    });
  });
};

// Task Actions
export const startViewingTask = (taskId: string): Promise<any> => {
  return new Promise((resolve, reject) => {
    if (!socket) {
      reject(new Error('Socket not connected'));
      return;
    }
    socket.emit('task:viewing:start', { taskId }, (response: any) => {
      if (response.error) {
        reject(new Error(response.error));
      } else {
        resolve(response);
      }
    });
  });
};

export const stopViewingTask = (taskId: string): Promise<any> => {
  return new Promise((resolve, reject) => {
    if (!socket) {
      reject(new Error('Socket not connected'));
      return;
    }
    socket.emit('task:viewing:stop', { taskId }, (response: any) => {
      if (response.error) {
        reject(new Error(response.error));
      } else {
        resolve(response);
      }
    });
  });
};

export const createTaskViaSocket = (
  title: string,
  description?: string,
): Promise<any> => {
  return new Promise((resolve, reject) => {
    if (!socket) {
      reject(new Error('Socket not connected'));
      return;
    }
    socket.emit('task:create', { title, description }, (response: any) => {
      if (response.error) {
        reject(new Error(response.error));
      } else {
        resolve(response);
      }
    });
  });
};

export const updateTaskViaSocket = (
  id: string,
  updates: {
    title?: string;
    description?: string;
    completed?: boolean;
    status?: string;
    version?: number;
  },
): Promise<any> => {
  return new Promise((resolve, reject) => {
    if (!socket) {
      reject(new Error('Socket not connected'));
      return;
    }
    socket.emit('task:update', { id, ...updates }, (response: any) => {
      if (response.error) {
        reject(new Error(response.error));
      } else {
        resolve(response);
      }
    });
  });
};

export const deleteTaskViaSocket = (id: string): Promise<any> => {
  return new Promise((resolve, reject) => {
    if (!socket) {
      reject(new Error('Socket not connected'));
      return;
    }
    socket.emit('task:delete', { id }, (response: any) => {
      if (response.error) {
        reject(new Error(response.error));
      } else {
        resolve(response);
      }
    });
  });
};

// Notification Actions
export const acknowledgeNotification = (
  notificationId: string,
): Promise<any> => {
  return new Promise((resolve, reject) => {
    if (!socket) {
      reject(new Error('Socket not connected'));
      return;
    }
    socket.emit(
      'notification:acknowledge',
      { notificationId },
      (response: any) => {
        if (response.error) {
          reject(new Error(response.error));
        } else {
          resolve(response);
        }
      },
    );
  });
};

// Presence Actions
export const getPresence = (taskId?: string): Promise<any> => {
  return new Promise((resolve, reject) => {
    if (!socket) {
      reject(new Error('Socket not connected'));
      return;
    }
    socket.emit('presence:get', { taskId }, (response: any) => {
      if (response.error) {
        reject(new Error(response.error));
      } else {
        resolve(response);
      }
    });
  });
};
