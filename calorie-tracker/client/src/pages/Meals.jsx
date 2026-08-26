import React, { useEffect, useState } from 'react'
import mealsService from '../services/meals'
import { Link } from 'react-router-dom'

export default function Meals() {
  const [meals, setMeals] = useState([])

  useEffect(() => { mealsService.list().then(r => setMeals(r.data)).catch(() => {}) }, [])

  return (
    <div className="space-y-6">
      <div><div className="eyebrow">Your archive</div><h2 className="mt-2 text-4xl font-bold">Meals</h2><p className="mt-2 muted">Every plate, kept in one place.</p></div>
      <div className="space-y-3">
        {meals.map(m => (
          <Link key={m._id} to={`/meals/${m._id}`} className="surface block p-5 transition hover:border-[#d8f27d]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div><div className="text-lg font-bold">{m.mealName || m.items?.map(it => it.name).join(' + ') || 'Meal'}</div><div className="mt-1 text-sm muted">{new Date(m.createdAt).toLocaleString()}</div></div>
              <div className="accent font-bold">{m.totalCalories} kcal <span className="ml-2 text-xs muted">VIEW →</span></div>
            </div>
          </Link>
        ))}
        {!meals.length && <div className="surface p-8 text-center muted">No meals have been logged yet.</div>}
      </div>
    </div>
  )
}
