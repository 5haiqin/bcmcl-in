import type { QuizAttempt } from '../store/demoStore'
import { formatDuration } from '../lib/format'

const podium = ['#B8862E', '#8A8F8A', '#A85324']

export function accuracyOf(a: Pick<QuizAttempt, 'score' | 'attempted'>): number {
  return a.attempted ? (a.score / a.attempted) * 100 : 0
}

export function RankMark({ rank }: { rank: number }) {
  if (rank <= 3) {
    return (
      <span className="mono inline-grid h-7 w-7 place-items-center rounded-full text-[0.8rem] font-bold text-white" style={{ background: podium[rank - 1] }} aria-label={`Rank ${rank}`}>
        {rank}
      </span>
    )
  }
  return <span className="mono inline-grid h-7 w-7 place-items-center text-[0.85rem] text-ink-soft">{rank}</span>
}

interface LeaderboardProps {
  ranked: QuizAttempt[]
  limit: number
  highlightId?: string
  caption: string
  showLive?: boolean
}

export function Leaderboard({ ranked, limit, highlightId, caption, showLive }: LeaderboardProps) {
  const rows = ranked.slice(0, limit)
  const mineIndex = highlightId ? ranked.findIndex((a) => a.studentId === highlightId) : -1
  const mineOutside = mineIndex >= limit ? ranked[mineIndex] : null
  return (
    <div className="relative overflow-x-auto">
      <table className="w-full min-w-[34rem] text-left text-[0.92rem]">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-ink/70 text-[0.76rem] text-ink-soft">
            <th scope="col" className="w-14 py-2 pr-2 font-medium">Rank</th>
            <th scope="col" className="py-2 pr-3 font-medium">Member</th>
            <th scope="col" className="py-2 pr-3 text-right font-medium">Score</th>
            <th scope="col" className="py-2 pr-3 text-right font-medium">Accuracy</th>
            <th scope="col" className="py-2 text-right font-medium">Time</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((a, i) => (
            <Row key={a.id} a={a} rank={i + 1} mine={a.studentId === highlightId} showLive={showLive} />
          ))}
          {mineOutside && (
            <>
              <tr aria-hidden="true">
                <td colSpan={5} className="py-1 text-center text-ink-faint">
                  ⋯
                </td>
              </tr>
              <Row a={mineOutside} rank={mineIndex + 1} mine showLive={showLive} />
            </>
          )}
        </tbody>
      </table>
    </div>
  )
}

function Row({ a, rank, mine, showLive }: { a: QuizAttempt; rank: number; mine: boolean; showLive?: boolean }) {
  return (
    <tr className={`border-b border-rule ${mine ? 'bg-forest-tint' : rank <= 3 ? 'bg-ochre-tint/35' : ''}`}>
      <td className="py-2.5 pr-2">
        <RankMark rank={rank} />
      </td>
      <td className="py-2.5 pr-3">
        <span className={`font-semibold ${mine ? 'text-forest' : ''}`}>{a.name}</span>
        {mine && <span className="ml-2 rounded-sm bg-forest px-1.5 py-px text-[0.68rem] font-semibold text-alabaster">You</span>}
        {showLive && !a.seeded && <span className="ml-2 rounded-sm bg-ochre-tint px-1.5 py-px text-[0.68rem] font-semibold text-ochre">Live entry</span>}
        <span className="block text-[0.76rem] text-ink-soft">{a.exam}</span>
      </td>
      <td className="mono py-2.5 pr-3 text-right font-semibold">
        {a.score}/{a.total}
      </td>
      <td className="mono py-2.5 pr-3 text-right">{accuracyOf(a).toFixed(1)}%</td>
      <td className="mono py-2.5 text-right">{formatDuration(a.timeTakenSec)}</td>
    </tr>
  )
}
