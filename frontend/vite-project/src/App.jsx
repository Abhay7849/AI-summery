// src/App.jsx
import { useState, useEffect } from 'react';
import axios from 'axios';
import Login from './Login';
import './App.css';

function RobotIcon() {
  return (
    <svg viewBox="0 0 64 64" width="72" height="72">
      <rect x="20" y="8" width="24" height="6" rx="3" fill="#5EEAD4" />
      <circle cx="32" cy="6" r="3" fill="#A78BFA" />
      <rect x="14" y="16" width="36" height="30" rx="10" fill="url(#robotGrad)" />
      <circle cx="24" cy="30" r="4" fill="#0B0F1E" />
      <circle cx="40" cy="30" r="4" fill="#0B0F1E" />
      <rect x="22" y="40" width="20" height="3" rx="1.5" fill="#0B0F1E" opacity="0.6" />
      <rect x="6" y="24" width="6" height="14" rx="3" fill="#A78BFA" opacity="0.8" />
      <rect x="52" y="24" width="6" height="14" rx="3" fill="#5EEAD4" opacity="0.8" />
      <defs>
        <linearGradient id="robotGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#5EEAD4" />
          <stop offset="100%" stopColor="#A78BFA" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [user, setUser] = useState(
    localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')) : null
  );

  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedNoteId, setSelectedNoteId] = useState(null);

  const API_URL = 'http://localhost:5000/api/notes';

  const authHeader = { headers: { Authorization: `Bearer ${token}` } };

  useEffect(() => {
    if (token) fetchNotes();
  }, [token]);

  const fetchNotes = async () => {
    try {
      const res = await axios.get(API_URL, authHeader);
      setNotes(res.data);
    } catch (err) {
      console.log('Error fetching notes:', err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !content) return;

    setLoading(true);
    try {
      const res = await axios.post(API_URL, { title, content }, authHeader);
      setTitle('');
      setContent('');
      await fetchNotes();
      setSelectedNoteId(res.data._id);

      // 3 second baad ek baar aur refresh karo, taaki updated summary aa jaye
      setTimeout(() => {
        fetchNotes();
      }, 3000);

    } catch (err) {
      console.log('Error creating note:', err);
    }
    setLoading(false);
  };

  const handleLoginSuccess = (newToken, newUser) => {
    setToken(newToken);
    setUser(newUser);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
    setNotes([]);
    setSelectedNoteId(null);
  };

  if (!token) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  const selectedNote = notes.find((n) => n._id === selectedNoteId);

  return (
    <div className="layout">
      <div className="sidebar">
        <div className="sidebar-header">
          <span>✦ AI Notes</span>
        </div>

        <button className="new-note-btn" onClick={() => setSelectedNoteId(null)}>
          + New Note
        </button>

        <div className="sidebar-label">History</div>
        {notes.length === 0 && (
          <div className="empty-state" style={{ padding: '10px' }}>No notes yet</div>
        )}
        {notes.map((note) => (
          <div
            key={note._id}
            className={`sidebar-item ${note._id === selectedNoteId ? 'active' : ''}`}
            onClick={() => setSelectedNoteId(note._id)}
          >
            {note.title}
          </div>
        ))}

        <div className="sidebar-footer">
          <span className="user-email">{user?.email}</span>
          <button className="logout-btn" onClick={handleLogout}>Logout</button>
        </div>
      </div>

      <div className="main-panel">
        <div className="main-inner">
          <div className="header">
            <div className="robot-wrap">
              <div className={`robot-glow-ring ${loading ? 'active' : ''}`}></div>
              <RobotIcon />
            </div>
            <h1>{selectedNote ? selectedNote.title : 'New Note'}</h1>
            {!selectedNote && <p className="tagline">write it down. let AI summarize it.</p>}
          </div>

          {selectedNote ? (
            <div className="note-detail">
              <p className="content">{selectedNote.content}</p>
              <div className="ai-summary">✦ {selectedNote.summary}</div>
            </div>
          ) : (
            <form className="note-form" onSubmit={handleSubmit}>
              <input
                type="text"
                placeholder="Note title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              <textarea
                placeholder="Write your note..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
              />
              <button className="submit-btn" type="submit" disabled={loading}>
                {loading ? 'Thinking...' : 'Add Note'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;