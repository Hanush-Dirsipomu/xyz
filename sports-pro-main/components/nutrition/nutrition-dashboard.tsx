"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Flame, Beef, Wheat, Apple, Droplets, AlertTriangle, CheckCircle, Plus } from "lucide-react"

interface NutritionDashboardProps {
  selectedDate: Date
}

export function NutritionDashboard({ selectedDate }: NutritionDashboardProps) {
  const [nutritionData, setNutritionData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api'

  useEffect(() => {
    fetchNutritionData()
  }, [selectedDate])

  const fetchNutritionData = async () => {
    try {
      setLoading(true)
      const token = localStorage.getItem('token')
      const dateStr = selectedDate.toISOString().split('T')[0]
      
      const response = await fetch(`${API_BASE}/nutrition-new/daily/${dateStr}`, {
        headers: token ? { 'Authorization': `Bearer ${token}` } : {}
      })
      
      if (response.ok) {
        const data = await response.json()
        setNutritionData(data.nutrition)
      } else {
        throw new Error('Failed to fetch nutrition data')
      }
    } catch (error) {
      setError('Failed to load nutrition data')
      console.error('Error fetching nutrition:', error)
    } finally {
      setLoading(false)
    }
  }

  // Calculate current values from meals
  const calculateCurrentValues = () => {
    if (!nutritionData || !nutritionData.meals) {
      return {
        calories: 0,
        protein: 0,
        carbs: 0,
        fat: 0,
        fiber: 0,
        water: 0
      }
    }

    return nutritionData.meals.reduce((totals: any, meal: any) => {
      totals.calories += meal.calories || 0
      totals.protein += meal.protein || 0
      totals.carbs += meal.carbs || 0
      totals.fat += meal.fat || 0
      totals.fiber += meal.fiber || 0
      totals.water += meal.water || 0
      return totals
    }, { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, water: 0 })
  }

  const currentValues = calculateCurrentValues()
  const dailyGoals = nutritionData?.dailyGoals || {
    calories: 2400,
    protein: 120,
    carbs: 300,
    fat: 80,
    fiber: 25,
    water: 3.0
  }

  const dailyGoalsWithCurrent = {
    calories: { current: currentValues.calories, target: dailyGoals.calories, unit: "kcal" },
    protein: { current: currentValues.protein, target: dailyGoals.protein, unit: "g" },
    carbs: { current: currentValues.carbs, target: dailyGoals.carbs, unit: "g" },
    fat: { current: currentValues.fat, target: dailyGoals.fat, unit: "g" },
    fiber: { current: currentValues.fiber, target: dailyGoals.fiber, unit: "g" },
    water: { current: currentValues.water, target: dailyGoals.water, unit: "L" },
  }

  const getProgressColor = (current: number, target: number) => {
    const percentage = (current / target) * 100
    if (percentage < 50) return "bg-red-500"
    if (percentage < 80) return "bg-orange-500"
    if (percentage < 100) return "bg-blue-500"
    return "bg-green-500"
  }

  const getStatusIcon = (current: number, target: number) => {
    const percentage = (current / target) * 100
    if (percentage >= 90 && percentage <= 110) {
      return <CheckCircle className="w-4 h-4 text-green-500" />
    }
    return <AlertTriangle className="w-4 h-4 text-orange-500" />
  }

  const macros = [
    {
      name: "Calories",
      icon: Flame,
      data: dailyGoalsWithCurrent.calories,
      color: "text-red-500",
      bgColor: "bg-red-50 dark:bg-red-950/20",
    },
    {
      name: "Protein",
      icon: Beef,
      data: dailyGoalsWithCurrent.protein,
      color: "text-blue-500",
      bgColor: "bg-blue-50 dark:bg-blue-950/20",
    },
    {
      name: "Carbs",
      icon: Wheat,
      data: dailyGoalsWithCurrent.carbs,
      color: "text-orange-500",
      bgColor: "bg-orange-50 dark:bg-orange-950/20",
    },
    {
      name: "Fat",
      icon: Apple,
      data: dailyGoalsWithCurrent.fat,
      color: "text-green-500",
      bgColor: "bg-green-50 dark:bg-green-950/20",
    },
  ]

  const micronutrients = [
    { name: "Fiber", data: dailyGoalsWithCurrent.fiber, color: "text-purple-500" },
    { name: "Water", data: dailyGoalsWithCurrent.water, color: "text-cyan-500" },
  ]

  if (loading) {
    return (
      <div className="space-y-8">
        <Card>
          <CardContent className="pt-6 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
            <p className="mt-2 text-muted-foreground">Loading nutrition data...</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-8">
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-red-500">{error}</p>
            <Button onClick={fetchNutritionData} className="mt-2">Retry</Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Date and Quick Actions */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Today's Nutrition</CardTitle>
              <CardDescription>
                {selectedDate.toLocaleDateString("en-US", {
                  weekday: "long",
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </CardDescription>
            </div>
            <Button className="flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Log Food
            </Button>
          </div>
        </CardHeader>
      </Card>

      {/* Macronutrients */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {macros.map((macro) => {
          const percentage = (macro.data.current / macro.data.target) * 100
          return (
            <Card key={macro.name} className="hover:shadow-lg transition-all duration-300">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className={`w-10 h-10 rounded-lg ${macro.bgColor} flex items-center justify-center`}>
                    <macro.icon className={`w-5 h-5 ${macro.color}`} />
                  </div>
                  {getStatusIcon(macro.data.current, macro.data.target)}
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium">{macro.name}</span>
                      <span className="text-sm text-muted-foreground">{Math.round(percentage)}%</span>
                    </div>
                    <Progress value={Math.min(percentage, 100)} className="h-2" />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-bold">
                      {macro.data.current}
                      <span className="text-sm text-muted-foreground ml-1">{macro.data.unit}</span>
                    </span>
                    <span className="text-sm text-muted-foreground">
                      / {macro.data.target}
                      {macro.data.unit}
                    </span>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {macro.data.target - macro.data.current > 0
                      ? `${macro.data.target - macro.data.current}${macro.data.unit} remaining`
                      : `${macro.data.current - macro.data.target}${macro.data.unit} over target`}
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Micronutrients and Hydration */}
      <div className="grid sm:grid-cols-2 gap-6">
        {micronutrients.map((nutrient) => {
          const percentage = (nutrient.data.current / nutrient.data.target) * 100
          return (
            <Card key={nutrient.name}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Droplets className={`w-5 h-5 ${nutrient.color}`} />
                  {nutrient.name}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-bold">
                      {nutrient.data.current}
                      {nutrient.data.unit}
                    </span>
                    <Badge variant={percentage >= 90 ? "default" : "secondary"}>{Math.round(percentage)}%</Badge>
                  </div>
                  <Progress value={Math.min(percentage, 100)} className="h-2" />
                  <div className="text-sm text-muted-foreground">
                    Target: {nutrient.data.target}
                    {nutrient.data.unit}
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Meal Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Today's Meals</CardTitle>
          <CardDescription>Your logged meals and snacks</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[
              { meal: "Breakfast", calories: 450, time: "8:30 AM", items: "Oatmeal with berries, Greek yogurt" },
              { meal: "Lunch", calories: 650, time: "1:15 PM", items: "Grilled chicken salad, quinoa" },
              { meal: "Snack", calories: 200, time: "4:00 PM", items: "Apple with almond butter" },
              { meal: "Dinner", calories: 550, time: "7:30 PM", items: "Salmon, sweet potato, broccoli" },
            ].map((meal, index) => (
              <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                <div>
                  <div className="font-medium">{meal.meal}</div>
                  <div className="text-sm text-muted-foreground">{meal.items}</div>
                </div>
                <div className="text-right">
                  <div className="font-medium">{meal.calories} kcal</div>
                  <div className="text-sm text-muted-foreground">{meal.time}</div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
