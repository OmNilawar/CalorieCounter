import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import mealsService from '../services/meals'

export default function MealDetail() {
  const { id } = useParams()
  const [meal, setMeal] = useState(null)

  useEffect(() => { mealsService.get(id).then(r => setMeal(r.data)).catch(() => {}) }, [id])

  if (!meal) return <div>Loading...</div>

  return (
    <div>
      <h2 className="text-xl font-semibold">Meal Details</h2>
      <div className="mt-4 bg-white p-4 rounded shadow">
        <div className="text-sm text-gray-600">{new Date(meal.createdAt).toLocaleString()}</div>
        <h3 className="font-bold mt-2">{meal.mealType}</h3>
        <div className="mt-2">
          {meal.items.map((it, idx) => (
            <div key={idx} className="py-2 border-b last:border-b-0">
              <div className="font-medium">{it.name} × {it.quantity || 1}</div>
              <div className="text-sm text-gray-600">{it.calories} kcal | {it.protein}g protein</div>
            </div>
          ))}
        </div>
        <div className="mt-4 font-semibold">Total: {meal.totalCalories} kcal</div>
        <div className="text-sm text-gray-600">AI Confidence: {Math.round((meal.items.reduce((s,i)=>s+(i.confidence||0),0)/meal.items.length||0)*100)}%</div>
      </div>
    </div>
  )
}
