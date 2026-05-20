export default function ProfileSelect({ onChoose }) {
  return (
    <div className="flex flex-col items-center justify-center h-full px-8 gap-8" style={{ background: '#FAF7F2' }}>
      <div className="flex flex-col items-center gap-3">
        <div className="w-20 h-20 rounded-3xl flex items-center justify-center text-4xl shadow-sm" style={{ background: '#FFFFFF', border: '1px solid #E5DDD5' }}>
          ⛰
        </div>
        <div className="text-center">
          <h1 className="text-2xl font-bold tracking-tight" style={{ color: '#2C1A0E' }}>Road to Rainier</h1>
          <p className="text-sm mt-1" style={{ color: '#B5A497' }}>July 15, 2027 · RMI 4-Day Climb</p>
        </div>
      </div>

      <div className="w-full flex flex-col gap-3">
        <p className="text-center text-sm mb-1" style={{ color: '#7A6555' }}>Who are you, Toog?</p>

        <button onClick={() => onChoose('olivia')} className="w-full py-4 rounded-2xl shadow-sm transition-transform active:scale-[0.98]" style={{ background: '#FFFFFF', border: '1px solid #E5DDD5' }}>
          <div className="flex items-center gap-4 px-5">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0" style={{ background: '#EBF4FF', border: '1px solid #C5D9F0' }}>🐋</div>
            <div className="text-left">
              <div className="font-semibold text-lg" style={{ color: '#2C1A0E' }}>Olivia</div>
            </div>
          </div>
        </button>

        <button onClick={() => onChoose('sam')} className="w-full py-4 rounded-2xl shadow-sm transition-transform active:scale-[0.98]" style={{ background: '#FFFFFF', border: '1px solid #E5DDD5' }}>
          <div className="flex items-center gap-4 px-5">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0" style={{ background: '#EBF5EE', border: '1px solid #B8DCC0' }}>🐨</div>
            <div className="text-left">
              <div className="font-semibold text-lg" style={{ color: '#2C1A0E' }}>Sam</div>
            </div>
          </div>
        </button>
      </div>

      <p className="text-xs text-center" style={{ color: '#CFC4BA' }}>Switch anytime in Settings</p>
    </div>
  )
}
