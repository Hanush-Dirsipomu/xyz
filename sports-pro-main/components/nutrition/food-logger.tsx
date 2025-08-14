"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Search, Plus, Camera, Barcode, Clock, Trash2, Edit, Loader2 } from "lucide-react"

interface FoodLoggerProps {
  selectedDate: Date
  dietType: string
}

export function FoodLogger({ selectedDate, dietType }: FoodLoggerProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedMeal, setSelectedMeal] = useState("breakfast")
  const [nutritionData, setNutritionData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [addingMeal, setAddingMeal] = useState(false)
  const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5002/api'

  const mealTypes = [
    { id: "breakfast", name: "Breakfast", time: "6:00 - 10:00 AM" },
    { id: "lunch", name: "Lunch", time: "12:00 - 2:00 PM" },
    { id: "dinner", name: "Dinner", time: "6:00 - 9:00 PM" },
    { id: "snacks", name: "Snacks", time: "Anytime" },
  ]

  // Food database for suggestions
  const foodSuggestions = [
    {
      name: "Grilled Chicken Breast",
      calories: 165,
      protein: 31,
      carbs: 0,
      fat: 3.6,
      serving: "100g",
      category: "Protein",
    },
    {
      name: "Brown Rice",
      calories: 112,
      protein: 2.6,
      carbs: 23,
      fat: 0.9,
      serving: "100g cooked",
      category: "Carbs",
    },
    {
      name: "Avocado",
      calories: 160,
      protein: 2,
      carbs: 9,
      fat: 15,
      serving: "100g",
      category: "Healthy Fats",
    },
    {
      name: "Greek Yogurt",
      calories: 59,
      protein: 10,
      carbs: 3.6,
      fat: 0.4,
      serving: "100g",
      category: "Protein",
    },
    {
      name: "Banana",
      calories: 89,
      protein: 1.1,
      carbs: 23,
      fat: 0.3,
      serving: "1 medium",
      category: "Fruits",
    },
    {
      name: "Almonds",
      calories: 579,
      protein: 21,
      carbs: 22,
      fat: 50,
      serving: "100g",
      category: "Nuts",
    },
    {
      name: "Oatmeal with Berries",
      calories: 300,
      protein: 8,
      carbs: 54,
      fat: 6,
      serving: "1 bowl",
      category: "Breakfast",
    },
    {
      name: "Grilled Chicken Salad",
      calories: 450,
      protein: 35,
      carbs: 15,
      fat: 28,
      serving: "1 large bowl",
      category: "Lunch",
    },
    {
      name: "Apple with Almond Butter",
      calories: 200,
      protein: 4,
      carbs: 25,
      fat: 8,
      serving: "1 apple + 1 tbsp",
      category: "Snacks",
    },
  ]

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

  const addMeal = async (food: any, mealType: string) => {
    try {
      setAddingMeal(true)
      const token = localStorage.getItem('token')
      const dateStr = selectedDate.toISOString().split('T')[0]
      
      const mealData = {
        type: mealType,
        name: food.name,
        calories: food.calories,
        protein: food.protein,
        carbs: food.carbs,
        fat: food.fat,
        fiber: food.fiber || 0,
        water: food.water || 0
      }
      
      const response = await fetch(`${API_BASE}/nutrition-new/meal`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          date: dateStr,
          meal: mealData
        })
      })
      
      if (response.ok) {
        await fetchNutritionData() // Refresh data
        console.log(`Added ${food.name} to ${mealType}`)
      } else {
        throw new Error('Failed to add meal')
      }
    } catch (error) {
      console.error('Error adding meal:', error)
    } finally {
      setAddingMeal(false)
    }
  }

  const deleteMeal = async (mealId: string) => {
    try {
      const token = localStorage.getItem('token')
      const dateStr = selectedDate.toISOString().split('T')[0]
      
      const response = await fetch(`${API_BASE}/nutrition-new/meal/${mealId}?date=${dateStr}`, {
        method: 'DELETE',
        headers: token ? { 'Authorization': `Bearer ${token}` } : {}
      })
      
      if (response.ok) {
        await fetchNutritionData() // Refresh data
        console.log('Meal deleted successfully')
      } else {
        throw new Error('Failed to delete meal')
      }
    } catch (error) {
      console.error('Error deleting meal:', error)
    }
  }

  const filteredFoods = foodSuggestions.filter((food) => 
    food.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const getMealsByType = (mealType: string) => {
    if (!nutritionData || !nutritionData.meals) return []
    return nutritionData.meals.filter((meal: any) => meal.type === mealType)
  }

  if (loading) {
    return (
      <div className="space-y-8">
        <Card>
          <CardContent className="pt-6 text-center">
            <Loader2 className="w-8 h-8 mx-auto mb-4 animate-spin text-primary" />
            <p className="text-muted-foreground">Loading nutrition data...</p>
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
            <p className="text-red-500 mb-4">{error}</p>
            <Button onClick={fetchNutritionData}>Retry</Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Food Search */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="w-5 h-5" />
            Add Food
          </CardTitle>
          <CardDescription>Search and log your meals</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search foods..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button variant="outline" className="flex items-center gap-2 bg-transparent">
              <Camera className="w-4 h-4" />
              Photo
            </Button>
            <Button variant="outline" className="flex items-center gap-2 bg-transparent">
              <Barcode className="w-4 h-4" />
              Scan
            </Button>
          </div>

          {/* Food Suggestions */}
          {searchQuery && (
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {filteredFoods.map((food, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 cursor-pointer"
                >
                  <div>
                    <div className="font-medium">{food.name}</div>
                    <div className="text-sm text-muted-foreground">
                      {food.calories} kcal • {food.protein}g protein • {food.serving}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{food.category}</Badge>
                    <Button 
                      size="sm" 
                      onClick={() => addMeal(food, selectedMeal)}
                      disabled={addingMeal}
                    >
                      {addingMeal ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Add'}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Meal Tabs */}
      <Tabs value={selectedMeal} onValueChange={setSelectedMeal}>
        <TabsList className="grid w-full grid-cols-4">
          {mealTypes.map((meal) => (
            <TabsTrigger key={meal.id} value={meal.id} className="flex flex-col gap-1">
              <span>{meal.name}</span>
              <span className="text-xs text-muted-foreground">{meal.time}</span>
            </TabsTrigger>
          ))}
        </TabsList>

        {mealTypes.map((meal) => (
          <TabsContent key={meal.id} value={meal.id}>
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>{meal.name}</CardTitle>
                    <CardDescription>
                      {getMealsByType(meal.id).length} items logged
                    </CardDescription>
                  </div>
                  <Button className="flex items-center gap-2">
                    <Plus className="w-4 h-4" />
                    Add Food
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {getMealsByType(meal.id).length > 0 ? (
                    getMealsByType(meal.id).map((food: any, index: number) => (
                      <div key={food._id || index} className="flex items-center justify-between p-4 rounded-lg border bg-muted/30">
                        <div className="flex-1">
                          <div className="font-medium">{food.name}</div>
                          <div className="text-sm text-muted-foreground mb-2">{food.serving || '1 serving'}</div>
                          <div className="flex items-center gap-4 text-xs text-muted-foreground">
                            <span>{food.calories} kcal</span>
                            <span>{food.protein}g protein</span>
                            <span>{food.carbs}g carbs</span>
                            <span>{food.fat}g fat</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="text-right">
                            <div className="text-sm text-muted-foreground flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {new Date(food.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </div>
                          </div>
                          <Button variant="ghost" size="sm">
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => deleteMeal(food._id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <Plus className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>No foods logged for {meal.name.toLowerCase()} yet</p>
                      <p className="text-sm">Add your first item to get started</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>

      {/* Quick Add Favorites */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Add</CardTitle>
          <CardDescription>Your frequently logged foods</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {foodSuggestions.slice(0, 6).map((food, index) => (
              <div 
                key={index} 
                className="p-3 rounded-lg border hover:bg-muted/50 cursor-pointer transition-colors"
                onClick={() => addMeal(food, selectedMeal)}
              >
                <div className="font-medium text-sm">{food.name}</div>
                <div className="text-xs text-muted-foreground">
                  {food.calories} kcal • {food.serving}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
