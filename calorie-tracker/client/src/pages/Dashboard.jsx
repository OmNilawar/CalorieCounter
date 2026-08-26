import React, { useEffect, useState, useContext } from 'react'
import dashboardService from '../services/dashboard'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { AuthContext } from '../context/AuthContext'

function ProgressBar({ value = 0, total = 100, label }) {
  const pct = total ? Math.min(100, Math.round((value / total) * 100)) : 0
  return (
    <div className="surface p-5">
      <div className="eyebrow">{label}</div>
      <div className="mt-3 text-3xl font-bold">{Math.round(value)} <span className="muted text-base font-normal">/ {total}</span></div>
      <div className="mt-4 h-2 overflow-hidden rounded-full bg-[#101513]">
        <div className="h-full rounded-full bg-[#d8f27d] transition-all" style={{ width: `${pct}%` }} />
      </div>
      <div className="mt-2 text-right text-xs muted">{pct}% of goal</div>
    </div>
  )
}

export default function Dashboard() {
  const [today, setToday] = useState(null)
  const [weekly, setWeekly] = useState([])
  const { user } = useContext(AuthContext)

  useEffect(() => {
    dashboardService.today().then(r => setToday(r.data)).catch(() => {})
    dashboardService.weekly().then(r => setWeekly(r.data.days || [])).catch(() => {})
  }, [])

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><div className="eyebrow">Your daily record</div><h1 className="mt-2 text-4xl font-bold tracking-tight">Good food, clearly counted.</h1></div>
        <div className="muted text-sm">{new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}</div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <ProgressBar label={"Estimated Calories"} value={today?.totals?.calories || 0} total={user?.calorieGoal || 2400} />
        <ProgressBar label={"Protein (g)"} value={today?.totals?.protein || 0} total={user?.proteinGoal || 140} />
        <ProgressBar label={"Carbs (g)"} value={today?.totals?.carbs || 0} total={user?.carbGoal || 300} />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.15fr_.85fr]">
        <div className="surface p-5">
          <div className="flex items-center justify-between"><div><div className="eyebrow">Seven day view</div><h3 className="mt-1 text-xl font-bold">Weekly calories</h3></div><span className="accent text-sm">kcal</span></div>
          <div className="mt-5" style={{ width: '100%', height: 240 }}>
            <ResponsiveContainer>
              <LineChart data={weekly}>
                <XAxis dataKey="date" stroke="#748178" tickLine={false} axisLine={false} />
                <YAxis stroke="#748178" tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ background: '#202a25', border: '1px solid #3a4a3f', borderRadius: 6, color: '#f4f1e8' }} />
                <Line type="monotone" dataKey="calories" stroke="#d8f27d" dot={{ fill: '#d8f27d', r: 3 }} strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="surface p-5">
          <div className="eyebrow">Fuel log</div><h3 className="mt-1 text-xl font-bold">Today's meals</h3>
          <div className="mt-5 space-y-3">
            {today?.meals?.map(m => (
              <div key={m._id} className="surface-soft p-3">
                <div className="flex justify-between gap-3 text-sm"><div className="muted">{new Date(m.createdAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</div><div className="accent font-bold">{m.totalCalories} kcal</div>
                </div>
                <div className="mt-2 font-semibold">{m.mealName || m.items?.map(it=>it.name).join(', ')}</div>
              </div>
            ))}
            {!today?.meals?.length && <div className="surface-soft p-5 text-center muted">No meals logged today yet.</div>}
          </div>
        </div>
      </div>
    </div>
  )
}
