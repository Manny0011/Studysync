import { useState, useEffect, useRef } from 'react';
import { format, isToday, isYesterday } from 'date-fns';
import api from '../api/axios';
import { getSocket } from '../api/socket';
import useAuth from '../hooks/useAuth';
import ChatBubble from '../components/ChatBubble';

export default function Chat() {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [pastWeeks, setPastWeeks] = useState([]);
  const [showPast, setShowPast] = useState(false);
  const [selectedWeek, setSelectedWeek] = useState(null);
  const [isTyping, setIsTyping] = useState(false);
  const [loading, setLoading] = useState(true);
  const bottomRef = useRef(null);
  const typingTimeout = useRef(null);

  const fetchMessages = async (week = null) => {
    const url = week ? `/chat/messages?week=${week}` : '/chat/messages';
    const { data } = await api.get(url);
    setMessages(data);
    await api.put('/chat/read');
    setLoading(false);
  };

  const fetchPastWeeks = async () => {
    const { data } = await api.get('/chat/weeks');
    setPastWeeks(data);
  };

  useEffect(() => {
    fetchMessages();
    fetchPastWeeks();

    const socket = getSocket();
    if (socket) {
      socket.on('receive_message', (msg) => {
        setMessages(prev => [...prev, msg]);
      });
      socket.on('friend_typing', ({ isTyping }) => setIsTyping(isTyping));
    }

    return () => {
      if (socket) {
        socket.off('receive_message');
        socket.off('friend_typing');
      }
    };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!text.trim() || text.length > 500) return;
    try {
      const { data } = await api.post('/chat/messages', { text });
      setMessages(prev => [...prev, data]);
      setText('');
      const socket = getSocket();
      if (socket && user?.friendId) {
        socket.emit('send_message', { receiverId: user.friendId, message: data });
        socket.emit('typing', { receiverId: user.friendId, isTyping: false });
      }
    } catch (err) { console.error(err); }
  };

  const handleTyping = (val) => {
    setText(val);
    const socket = getSocket();
    if (socket && user?.friendId) {
      socket.emit('typing', { receiverId: user.friendId, isTyping: true });
      clearTimeout(typingTimeout.current);
      typingTimeout.current = setTimeout(() => {
        socket.emit('typing', { receiverId: user.friendId, isTyping: false });
      }, 1500);
    }
  };

  // Group messages by date
  const grouped = messages.reduce((acc, msg) => {
    const d = new Date(msg.createdAt).toDateString();
    if (!acc[d]) acc[d] = [];
    acc[d].push(msg);
    return acc;
  }, {});

  const dateLabel = (dateStr) => {
    const d = new Date(dateStr);
    if (isToday(d)) return 'Today';
    if (isYesterday(d)) return 'Yesterday';
    return format(d, 'EEE dd MMM');
  };

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary" /></div>;

  return (
    <div className="flex flex-col h-[calc(100vh-80px)] md:h-[calc(100vh-48px)] max-w-lg mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <h1 className="text-2xl font-extrabold text-text">Chat 💬</h1>
        <button onClick={() => { setShowPast(!showPast); fetchPastWeeks(); }}
          className="text-xs text-primary underline">
          {showPast ? 'Current week' : 'Past weeks'}
        </button>
      </div>

      {/* Past weeks modal */}
      {showPast && (
        <div className="card mb-3 space-y-2">
          <p className="text-sm font-semibold text-gray-600">Past Weeks</p>
          {pastWeeks.length === 0 && <p className="text-sm text-gray-400">No archived chats yet.</p>}
          {pastWeeks.map(w => (
            <button key={w} onClick={() => { setSelectedWeek(w); setShowPast(false); fetchMessages(w); }}
              className="block w-full text-left text-sm px-3 py-2 rounded-btn bg-gray-50 hover:bg-gray-100">
              {w} {selectedWeek === w && '✓'}
            </button>
          ))}
        </div>
      )}

      {selectedWeek && (
        <div className="flex items-center gap-2 mb-2">
          <span className="text-xs bg-warning/10 text-warning px-2 py-1 rounded-full">Viewing {selectedWeek} (read-only)</span>
          <button onClick={() => { setSelectedWeek(null); fetchMessages(); }} className="text-xs text-primary underline">Back to current</button>
        </div>
      )}

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto space-y-1 px-1">
        {Object.entries(grouped).map(([dateStr, msgs]) => (
          <div key={dateStr}>
            <div className="text-center my-3">
              <span className="text-xs bg-gray-100 text-gray-400 px-3 py-1 rounded-full">{dateLabel(dateStr)}</span>
            </div>
            {msgs.map(msg => {
              const senderId = msg.senderId?._id || msg.senderId;
              const isOwn = senderId?.toString() === user?._id?.toString();
              const senderName = isOwn ? user?.name : (msg.senderId?.name || 'Friend');
              return (
                <ChatBubble key={msg._id} message={msg}
                  isOwn={isOwn}
                  senderName={senderName} />
              );
            })}
          </div>
        ))}
        {messages.length === 0 && (
          <div className="text-center py-12 text-gray-400 text-sm">No messages yet. Say hi! 👋</div>
        )}
        {isTyping && (
          <div className="flex items-center gap-2 text-xs text-gray-400 px-1 py-1">
            <span className="flex gap-0.5">
              {[0, 1, 2].map(i => (
                <span key={i} className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
              ))}
            </span>
            Friend is typing...
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      {!selectedWeek && (
        <div className="mt-3 flex gap-2 items-end">
          <div className="flex-1 relative">
            <textarea
              className="input resize-none pr-16"
              rows={1}
              placeholder="Type a message..."
              value={text}
              maxLength={500}
              onChange={e => handleTyping(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
            />
            <span className="absolute right-2 bottom-2 text-xs text-gray-300">{text.length}/500</span>
          </div>
          <button onClick={handleSend} disabled={!text.trim() || text.length > 500}
            className="btn-primary px-4 py-2 flex-shrink-0">
            Send
          </button>
        </div>
      )}
    </div>
  );
}
