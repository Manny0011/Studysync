const STATUS_COLORS = {
  completed: 'bg-success text-white',
  in_progress: 'bg-warning text-white',
  not_started: 'bg-gray-100 text-gray-400',
};

export default function EpisodeTracker({ myProgress = {}, friendProgress = {}, myName, friendName, onToggle }) {
  return (
    <div className="card">
      <h3 className="text-sm font-semibold text-gray-700 mb-3">📚 Episode Progress</h3>
      <div className="grid grid-cols-2 gap-2 text-xs font-medium text-center mb-2">
        <div className="text-primary">{myName || 'You'}</div>
        <div className="text-friend">{friendName || 'Friend'}</div>
      </div>
      {Array.from({ length: 9 }, (_, i) => i + 1).map(ep => (
        <div key={ep} className="grid grid-cols-[auto_1fr_1fr] gap-2 items-center mb-2">
          <span className="text-xs text-gray-400 w-10">Ep {ep}</span>
          <button
            onClick={() => onToggle && onToggle(ep)}
            className={`text-xs px-2 py-1 rounded-full font-medium transition ${STATUS_COLORS[myProgress[`ep${ep}`] || 'not_started']}`}
          >
            {myProgress[`ep${ep}`] === 'completed' ? '✓ Done' : myProgress[`ep${ep}`] === 'in_progress' ? '⏳ In Progress' : '○ Not started'}
          </button>
          <div className={`text-xs px-2 py-1 rounded-full font-medium text-center ${STATUS_COLORS[friendProgress[`ep${ep}`] || 'not_started']}`}>
            {friendProgress[`ep${ep}`] === 'completed' ? '✓ Done' : friendProgress[`ep${ep}`] === 'in_progress' ? '⏳ In Progress' : '○ Not started'}
          </div>
        </div>
      ))}
    </div>
  );
}
