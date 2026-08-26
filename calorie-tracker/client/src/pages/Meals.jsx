import React, { useEffect, useState } from 'react'
import mealsService from '../services/meals'
import { Link } from 'react-router-dom'

export default function Meals() {
  const [meals, setMeals] = useState([])

  useEffect(() => { mealsService.list().then(r => setMeals(r.data)).catch(() => {}) }, [])

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Meals</h2>
      <div className="space-y-3">
        {meals.map(m => (
          <Link key={m._id} to={`/meals/${m._id}`} className="block p-3 bg-white rounded shadow">
            <div className="flex justify-between">
              <div>{new Date(m.createdAt).toLocaleString()}</div>
              <div>{m.totalCalories} kcal</div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
