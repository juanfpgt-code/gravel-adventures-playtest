export default function FeedbackBar({ msg, col }) {
  return (
    <div className="pop-in" style={{
      background: 'var(--s1)',
      border: `1px solid ${col}35`,
      borderLeft: `3px solid ${col}`,
      borderRadius: 12, padding: '10px 13px',
      fontSize: 13, color: col, fontWeight: 600,
    }}>
      {msg}
    </div>
  )
}
