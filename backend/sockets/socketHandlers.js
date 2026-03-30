export function setupSocketHandlers(io) {
  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.id}`);

    // Join a review session room
    socket.on('join_session', async (data) => {
      const { sessionId, userId } = data;
      
      if (!sessionId) {
        socket.emit('error', { message: 'Session ID required' });
        return;
      }

      try {
        // Join the session room
        socket.join(sessionId);
        
        // Notify others in the session
        socket.to(sessionId).emit('user_joined', {
          userId,
          socketId: socket.id,
          timestamp: new Date().toISOString()
        });

        socket.emit('session_joined', { 
          sessionId,
          message: 'Successfully joined session' 
        });

        console.log(`User ${userId} joined session ${sessionId}`);
      } catch (error) {
        socket.emit('error', { message: 'Failed to join session' });
        console.error('Join session error:', error);
      }
    });

    // Leave a review session room
    socket.on('leave_session', (data) => {
      const { sessionId, userId } = data;
      
      if (!sessionId) {
        socket.emit('error', { message: 'Session ID required' });
        return;
      }

      try {
        socket.leave(sessionId);
        
        // Notify others in the session
        socket.to(sessionId).emit('user_left', {
          userId,
          socketId: socket.id,
          timestamp: new Date().toISOString()
        });

        console.log(`User ${userId} left session ${sessionId}`);
      } catch (error) {
        socket.emit('error', { message: 'Failed to leave session' });
        console.error('Leave session error:', error);
      }
    });

    // Real-time code review comments
    socket.on('add_comment', async (data) => {
      const { sessionId, reviewId, content, lineNumber, filePath } = data;
      
      if (!sessionId || !reviewId || !content) {
        socket.emit('error', { message: 'Session ID, review ID, and content are required' });
        return;
      }

      try {
        // Broadcast comment to all users in the session
        socket.to(sessionId).emit('new_comment', {
          reviewId,
          content,
          lineNumber,
          filePath,
          userId: data.userId,
          timestamp: new Date().toISOString()
        });

        console.log(`New comment added to review ${reviewId} in session ${sessionId}`);
      } catch (error) {
        socket.emit('error', { message: 'Failed to add comment' });
        console.error('Add comment error:', error);
      }
    });

    // Real-time code review updates
    socket.on('review_update', async (data) => {
      const { sessionId, reviewId, status, score } = data;
      
      if (!sessionId || !reviewId) {
        socket.emit('error', { message: 'Session ID and review ID are required' });
        return;
      }

      try {
        // Broadcast review update to all users in the session
        socket.to(sessionId).emit('review_updated', {
          reviewId,
          status,
          score,
          userId: data.userId,
          timestamp: new Date().toISOString()
        });

        console.log(`Review ${reviewId} updated in session ${sessionId}`);
      } catch (error) {
        socket.emit('error', { message: 'Failed to update review' });
        console.error('Review update error:', error);
      }
    });

    // Real-time cursor position sharing
    socket.on('cursor_move', (data) => {
      const { sessionId, filePath, lineNumber, column } = data;
      
      if (!sessionId) {
        return;
      }

      try {
        // Broadcast cursor position to other users in the session
        socket.to(sessionId).emit('user_cursor_move', {
          userId: data.userId,
          socketId: socket.id,
          filePath,
          lineNumber,
          column,
          timestamp: new Date().toISOString()
        });
      } catch (error) {
        console.error('Cursor move error:', error);
      }
    });

    // Real-time file selection sharing
    socket.on('file_select', (data) => {
      const { sessionId, filePath } = data;
      
      if (!sessionId || !filePath) {
        return;
      }

      try {
        // Broadcast file selection to other users in the session
        socket.to(sessionId).emit('user_file_select', {
          userId: data.userId,
          socketId: socket.id,
          filePath,
          timestamp: new Date().toISOString()
        });
      } catch (error) {
        console.error('File select error:', error);
      }
    });

    // Real-time typing indicator
    socket.on('typing_start', (data) => {
      const { sessionId } = data;
      
      if (!sessionId) {
        return;
      }

      try {
        // Broadcast typing start to other users in the session
        socket.to(sessionId).emit('user_typing_start', {
          userId: data.userId,
          socketId: socket.id,
          timestamp: new Date().toISOString()
        });
      } catch (error) {
        console.error('Typing start error:', error);
      }
    });

    socket.on('typing_stop', (data) => {
      const { sessionId } = data;
      
      if (!sessionId) {
        return;
      }

      try {
        // Broadcast typing stop to other users in the session
        socket.to(sessionId).emit('user_typing_stop', {
          userId: data.userId,
          socketId: socket.id,
          timestamp: new Date().toISOString()
        });
      } catch (error) {
        console.error('Typing stop error:', error);
      }
    });

    // Real-time session status updates
    socket.on('session_status_update', (data) => {
      const { sessionId, status } = data;
      
      if (!sessionId) {
        socket.emit('error', { message: 'Session ID required' });
        return;
      }

      try {
        // Broadcast session status update to all users in the session
        socket.to(sessionId).emit('session_status_changed', {
          status,
          userId: data.userId,
          timestamp: new Date().toISOString()
        });

        console.log(`Session ${sessionId} status updated to ${status}`);
      } catch (error) {
        socket.emit('error', { message: 'Failed to update session status' });
        console.error('Session status update error:', error);
      }
    });

    // Handle disconnection
    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.id}`);
      
      // You might want to handle cleanup here, like removing the user from sessions
      // This would require tracking which sessions each socket is in
    });

    // Handle connection errors
    socket.on('error', (error) => {
      console.error('Socket error:', error);
    });
  });
}