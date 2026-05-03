// Tag classification based on label keywords
function getTagClass(label = '') {
  const l = label.toLowerCase();
  if (l.includes('fresh') || l.includes('uth') || l.includes('chai')) return 'tag-fresh';
  if (l.includes('dsa') || l.includes('algo')) return 'tag-dsa';
  if (l.includes('cohort') || l.includes('class') || l.includes('revision') || l.includes('notes')) return 'tag-cohort';
  if (l.includes('breakfast') || l.includes('dinner') || l.includes('khana') || l.includes('lunch') || l.includes('kha')) return 'tag-khana';
  if (l.includes('project') || l.includes('code') || l.includes('practice')) return 'tag-project';
  if (l.includes('break') || l.includes('snack') || l.includes('stretch')) return 'tag-break';
  if (l.includes('neend') || l.includes('sleep') || l.includes('so jao') || l.includes('ghante')) return 'tag-neend';
  if (l.includes('free') || l.includes('walk') || l.includes('chill') || l.includes('phone')) return 'tag-free';
  if (l.includes('live')) return 'tag-live';
  return 'tag-default';
}

function getTagLabel(label = '') {
  const l = label.toLowerCase();
  if (l.includes('fresh') || l.includes('uth') || l.includes('chai')) return 'fresh';
  if (l.includes('dsa') || l.includes('algo')) return 'DSA';
  if (l.includes('cohort')) return 'cohort';
  if (l.includes('breakfast') || l.includes('dinner') || l.includes('khana') || l.includes('kha')) return 'khana';
  if (l.includes('project') || l.includes('code')) return 'project';
  if (l.includes('break') || l.includes('snack')) return 'break';
  if (l.includes('neend') || l.includes('sleep') || l.includes('so jao')) return 'neend';
  if (l.includes('free') || l.includes('walk') || l.includes('chill')) return 'free';
  if (l.includes('live')) return 'live';
  return null;
}

export default function TimetableRow({ slot, ticked, onToggle, readOnly }) {
  const tagClass = getTagClass(slot.label);
  const tagLabel = getTagLabel(slot.label);
  const isLive = slot.label?.toLowerCase().includes('live');

  return (
    <div
      onClick={() => !readOnly && onToggle && onToggle(slot._id)}
      className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${!readOnly ? 'cursor-pointer' : ''}`}
      style={{
        background: ticked
          ? 'linear-gradient(135deg, rgba(34,197,94,0.12), rgba(34,197,94,0.04))'
          : 'rgba(255,255,255,0.03)',
        border: ticked
          ? '1px solid rgba(34,197,94,0.25)'
          : '1px solid rgba(255,255,255,0.06)',
        opacity: ticked && !readOnly ? 0.75 : 1,
      }}
    >
      {/* Checkbox */}
      {!readOnly && (
        <div className="w-5 h-5 rounded-md flex items-center justify-center flex-shrink-0 transition-all"
          style={{
            background: ticked ? 'linear-gradient(135deg,#22c55e,#16a34a)' : 'rgba(255,255,255,0.05)',
            border: ticked ? 'none' : '1px solid rgba(255,255,255,0.15)',
            boxShadow: ticked ? '0 0 8px rgba(34,197,94,0.4)' : 'none',
          }}>
          {ticked && <span className="text-white text-xs font-bold">✓</span>}
        </div>
      )}
      {readOnly && (
        <div className="w-5 h-5 rounded-md flex items-center justify-center flex-shrink-0"
          style={{ background: ticked ? 'rgba(16,185,129,0.2)' : 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
          {ticked && <span style={{ color: '#10b981', fontSize: '10px' }}>✓</span>}
        </div>
      )}

      {/* Time */}
      {slot.startTime && slot.startTime !== '00:00' && (
        <span className="text-xs font-mono flex-shrink-0 w-24" style={{ color: '#4a4570' }}>
          {slot.startTime} – {slot.endTime}
        </span>
      )}

      {/* Label */}
      <div className="flex items-center gap-2 flex-1 min-w-0">
        {isLive && <span className="pulse-dot flex-shrink-0" />}
        <span className="text-sm font-medium truncate" style={{ color: ticked ? '#8b82b0' : '#e8e4ff', textDecoration: ticked ? 'line-through' : 'none' }}>
          {slot.label}
        </span>
      </div>

      {/* Tag */}
      {tagLabel && (
        <span className={`badge ${tagClass} flex-shrink-0`}>{tagLabel}</span>
      )}
    </div>
  );
}
