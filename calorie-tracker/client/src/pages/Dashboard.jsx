import React, { useEffect, useState, useContext } from 'react'
import dashboardService from '../services/dashboard'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { AuthContext } from '../context/AuthContext'

function ProgressBar({ value = 0, total = 100, label }) {
  const pct = Math.min(100, Math.round((value / total) * 100))
  return (
    <div className="p-4 bg-white rounded shadow">
      <div className="text-sm text-gray-600">{label}</div>
      <div className="text-2xl font-bold">{Math.round(value)} / {total}</div>
      <div className="w-full bg-gray-200 rounded h-3 mt-2 overflow-hidden">
        <div className="bg-green-500 h-3" style={{ width: `${pct}%` }} />
      </div>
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
    <div>
      <h1 className="text-2xl font-semibold mb-4">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <ProgressBar label={"Estimated Calories"} value={today?.totals?.calories || 0} total={user?.calorieGoal || 2400} />
        <ProgressBar label={"Protein (g)"} value={today?.totals?.protein || 0} total={user?.proteinGoal || 140} />
        <ProgressBar label={"Carbs (g)"} value={today?.totals?.carbs || 0} total={user?.carbGoal || 300} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white p-4 rounded shadow">
          <h3 className="font-semibold mb-2">Weekly Calories</h3>
          <div style={{ width: '100%', height: 240 }}>
            <ResponsiveContainer>
              <LineChart data={weekly}>
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="calories" stroke="#16a34a" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-4 rounded shadow">
          <h3 className="font-semibold mb-2">Today's Meals</h3>
          <div className="space-y-3">
            {today?.meals?.map(m => (
              <div key={m._id} className="p-3 border rounded">
                <div className="flex justify-between">
                  <div>{new Date(m.createdAt).toLocaleTimeString()}</div>
                  <div>{m.totalCalories} kcal</div>
                </div>
                <div className="text-sm text-gray-600">{m.items?.map(it=>it.name).join(', ')}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
