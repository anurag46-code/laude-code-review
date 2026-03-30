import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { authenticateToken } from './auth.js';
import { dbRun, dbGet, dbAll } from '../database/db.js';

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Create a new review session
router.post('/', async (req, res) => {
  try {
    const { repoOwner, repoName, branch = 'main', title, description } = req.body;
    
    if (!repoOwner || !repoName) {
      return res.status(400).json({ error: 'Repository owner and name are required' });
    }

    const sessionId = uuidv4();
    
    await dbRun(
      `INSERT INTO review_sessions (session_id, owner_id, repo_owner, repo_name, branch, title, description)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [sessionId, req.user.userId, repoOwner, repoName, branch, title, description]
    );

    // Add owner as participant
    await dbRun(
      'INSERT INTO session_participants (session_id, user_id, role) VALUES (?, ?, ?)',
      [sessionId, req.user.userId, 'owner']
    );

    const session = await dbGet(
      `SELECT rs.*, u.username as owner_name 
       FROM review_sessions rs 
       JOIN users u ON rs.owner_id = u.id 
       WHERE rs.session_id = ?`,
      [sessionId]
    );

    res.status(201).json({ session });
  } catch (error) {
    console.error('Create session error:', error);
    res.status(500).json({ error: 'Failed to create session' });
  }
});

// Get user's sessions
router.get('/', async (req, res) => {
  try {
    const sessions = await dbAll(
      `SELECT rs.*, u.username as owner_name 
       FROM review_sessions rs 
       JOIN users u ON rs.owner_id = u.id 
       WHERE rs.owner_id = ? 
       ORDER BY rs.created_at DESC`,
      [req.user.userId]
    );
    
    res.json({ sessions });
  } catch (error) {
    console.error('Get sessions error:', error);
    res.status(500).json({ error: 'Failed to fetch sessions' });
  }
});

// Get session details
router.get('/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;
    
    const session = await dbGet(
      `SELECT rs.*, u.username as owner_name 
       FROM review_sessions rs 
       JOIN users u ON rs.owner_id = u.id 
       WHERE rs.session_id = ?`,
      [sessionId]
    );
    
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    // Get participants
    const participants = await dbAll(
      `SELECT sp.*, u.username, u.avatar_url 
       FROM session_participants sp 
       JOIN users u ON sp.user_id = u.id 
       WHERE sp.session_id = ?`,
      [sessionId]
    );

    // Get reviews count
    const reviewsCount = await dbGet(
      'SELECT COUNT(*) as count FROM code_reviews WHERE session_id = ?',
      [sessionId]
    );

    res.json({ 
      session: {
        ...session,
        participants,
        reviewsCount: reviewsCount.count
      }
    });
  } catch (error) {
    console.error('Get session error:', error);
    res.status(500).json({ error: 'Failed to fetch session' });
  }
});

// Join a session
router.post('/:sessionId/join', async (req, res) => {
  try {
    const { sessionId } = req.params;
    
    const session = await dbGet('SELECT * FROM review_sessions WHERE session_id = ?', [sessionId]);
    
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    // Check if user is already a participant
    const existingParticipant = await dbGet(
      'SELECT * FROM session_participants WHERE session_id = ? AND user_id = ?',
      [sessionId, req.user.userId]
    );

    if (existingParticipant) {
      return res.status(400).json({ error: 'Already joined this session' });
    }

    await dbRun(
      'INSERT INTO session_participants (session_id, user_id, role) VALUES (?, ?, ?)',
      [sessionId, req.user.userId, 'reviewer']
    );

    res.json({ message: 'Joined session successfully' });
  } catch (error) {
    console.error('Join session error:', error);
    res.status(500).json({ error: 'Failed to join session' });
  }
});

// Leave a session
router.post('/:sessionId/leave', async (req, res) => {
  try {
    const { sessionId } = req.params;
    
    // Check if user is a participant
    const participant = await dbGet(
      'SELECT * FROM session_participants WHERE session_id = ? AND user_id = ?',
      [sessionId, req.user.userId]
    );

    if (!participant) {
      return res.status(400).json({ error: 'Not a participant of this session' });
    }

    // Don't allow owner to leave their own session
    const session = await dbGet('SELECT owner_id FROM review_sessions WHERE session_id = ?', [sessionId]);
    if (session.owner_id === req.user.userId) {
      return res.status(400).json({ error: 'Session owner cannot leave the session' });
    }

    await dbRun(
      'DELETE FROM session_participants WHERE session_id = ? AND user_id = ?',
      [sessionId, req.user.userId]
    );

    res.json({ message: 'Left session successfully' });
  } catch (error) {
    console.error('Leave session error:', error);
    res.status(500).json({ error: 'Failed to leave session' });
  }
});

// Update session
router.put('/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { title, description, status } = req.body;
    
    const session = await dbGet('SELECT * FROM review_sessions WHERE session_id = ?', [sessionId]);
    
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    // Only owner can update session
    if (session.owner_id !== req.user.userId) {
      return res.status(403).json({ error: 'Only session owner can update session' });
    }

    const updates = [];
    const params = [];
    
    if (title !== undefined) {
      updates.push('title = ?');
      params.push(title);
    }
    
    if (description !== undefined) {
      updates.push('description = ?');
      params.push(description);
    }
    
    if (status !== undefined) {
      updates.push('status = ?');
      params.push(status);
    }
    
    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    updates.push('updated_at = CURRENT_TIMESTAMP');
    params.push(sessionId);

    await dbRun(
      `UPDATE review_sessions SET ${updates.join(', ')} WHERE session_id = ?`,
      params
    );

    const updatedSession = await dbGet(
      `SELECT rs.*, u.username as owner_name 
       FROM review_sessions rs 
       JOIN users u ON rs.owner_id = u.id 
       WHERE rs.session_id = ?`,
      [sessionId]
    );

    res.json({ session: updatedSession });
  } catch (error) {
    console.error('Update session error:', error);
    res.status(500).json({ error: 'Failed to update session' });
  }
});

// Get session participants
router.get('/:sessionId/participants', async (req, res) => {
  try {
    const { sessionId } = req.params;
    
    const participants = await dbAll(
      `SELECT sp.*, u.username, u.avatar_url 
       FROM session_participants sp 
       JOIN users u ON sp.user_id = u.id 
       WHERE sp.session_id = ?`,
      [sessionId]
    );
    
    res.json({ participants });
  } catch (error) {
    console.error('Get participants error:', error);
    res.status(500).json({ error: 'Failed to fetch participants' });
  }
});

export default router;