import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import mealsService from '../services/meals'

export default function MealDetail() {
  const { id } = useParams()
  const [meal, setMeal] = useState(null)

  useEffect(() => { mealsService.get(id).then(r => setMeal(r.data)).catch(() => {}) }, [id])

  if (!meal) return <div className="muted">Loading meal...</div>

  return (
    <div className="space-y-6">
      <div><div className="eyebrow">Meal record</div><h2 className="mt-2 text-4xl font-bold">{meal.mealName || 'Meal details'}</h2><div className="mt-2 muted">{new Date(meal.createdAt).toLocaleString()}</div></div>
      <div className="surface p-5">
        <div className="flex flex-wrap gap-3 text-sm"><span className="surface-soft px-3 py-1">{meal.mealType}</span><span className="accent px-3 py-1">{meal.totalCalories} kcal total</span></div>
        <div className="mt-5">
          {meal.items.map((it, idx) => (
            <div key={idx} className="flex items-center justify-between gap-4 border-b border-[#344139] py-4 last:border-b-0">
              <div><div className="font-bold">{it.name} <span className="muted font-normal">× {it.quantity || 1}</span></div><div className="mt-1 text-sm muted">{it.protein}g protein · {it.carbs}g carbs · {it.fat}g fat</div></div><div className="accent font-bold">{it.calories} kcal</div>
            </div>
          ))}
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3 border-t border-[#344139] pt-5 text-sm sm:grid-cols-4"><div><span className="block muted">Calories</span><b className="text-lg">{meal.totalCalories}</b></div><div><span className="block muted">Protein</span><b className="text-lg">{meal.totalProtein}g</b></div><div><span className="block muted">Carbs</span><b className="text-lg">{meal.totalCarbs}g</b></div><div><span className="block muted">Fat</span><b className="text-lg">{meal.totalFat}g</b></div></div>
        <div className="mt-5 text-sm muted">AI confidence: {Math.round((meal.items.reduce((s,i)=>s+(i.confidence||0),0)/meal.items.length||0)*100)}%</div>
      </div>
    </div>
  )
}
