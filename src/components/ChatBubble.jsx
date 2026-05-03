import { format } from 'date-fns';
export default function ChatBubble({ msg, message, isMe, isOwn, senderName }) {
  // Support both prop naming styles
  const chatMsg = msg || message;
  const isMine = isMe !== undefined ? isMe : isOwn;
  const displayName = senderName || '';

  return (
    <div className={`flex ${isMine ? 'justify-end' : 'justify-start'} mb-2`}>
      <div className="max-w-[75%]">
        {!isMine && displayName && (
          <p className="text-xs mb-0.5 px-1" style={{ color: '#8b82b0' }}>{displayName}</p>
        )}
        <div className="px-4 py-2.5 rounded-2xl text-sm font-medium"
          style={isMine
            ? { background: 'linear-gradient(135deg,#7c6aff,#5b4de8)', color: 'white', borderBottomRightRadius: '4px', boxShadow: '0 4px 12px rgba(124,106,255,0.3)' }
            : { background: 'rgba(255,255,255,0.07)', color: '#e8e4ff', border: '1px solid rgba(255,255,255,0.08)', borderBottomLeftRadius: '4px' }}>
          {chatMsg?.text}
        </div>
        <p className={`text-xs mt-0.5 ${isMine ? 'text-right' : 'text-left'}`} style={{ color: '#4a4570' }}>
          {chatMsg?.createdAt ? format(new Date(chatMsg.createdAt), 'h:mm a') : ''}
        </p>
      </div>
    </div>
  );
}
