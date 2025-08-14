"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Trophy, Target, Star, Award, Medal, Crown, Zap, Calendar, Loader2 } from "lucide-react"

export function Achievements() {
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [userStats, setUserStats] = useState({
    totalAchievements: 0,
    points: 0,
    rank: "Bronze Athlete",
    level: 1,
    nextLevelPoints: 100,
  })
  const [achievements, setAchievements] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api'

  useEffect(() => {
    fetchAchievements()
  }, [])

  const fetchAchievements = async () => {
    try {
      setLoading(true)
      const [achievementsRes, progressRes] = await Promise.all([
        fetch(`${API_BASE}/achievements`),
        fetch(`${API_BASE}/achievements/user/progress`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
          }
        })
      ])

      if (achievementsRes.ok) {
        const achievementsData = await achievementsRes.json()
        setAchievements(achievementsData.achievements || [])
      }

      if (progressRes.ok) {
        const progressData = await progressRes.json()
        setUserStats({
          totalAchievements: progressData.stats.earnedAchievements,
          points: progressData.stats.totalPoints,
          rank: getRankFromPoints(progressData.stats.totalPoints),
          level: Math.floor(progressData.stats.totalPoints / 100) + 1,
          nextLevelPoints: (Math.floor(progressData.stats.totalPoints / 100) + 1) * 100
        })
      }
    } catch (error) {
      setError('Failed to load achievements')
    } finally {
      setLoading(false)
    }
  }

  const getRankFromPoints = (points: number) => {
    if (points >= 5000) return "Legendary Athlete"
    if (points >= 3000) return "Diamond Athlete"
    if (points >= 2000) return "Gold Athlete"
    if (points >= 1000) return "Silver Athlete"
    if (points >= 500) return "Bronze Athlete"
    return "Rookie Athlete"
  }

  // Transform backend achievements to frontend format
  const transformedAchievements = achievements.map(achievement => ({
    id: achievement._id || achievement.id,
    title: achievement.title,
    description: achievement.description,
    category: achievement.category,
    icon: getIconFromName(achievement.icon || 'trophy'),
    color: achievement.color || 'text-yellow-600',
    points: achievement.points,
    earned: false, // This will be determined by user progress
    earnedDate: null,
    rarity: achievement.rarity,
    progress: 0
  }))

  const getIconFromName = (iconName: string) => {
    const iconMap: { [key: string]: any } = {
      trophy: Trophy,
      target: Target,
      star: Star,
      award: Award,
      medal: Medal,
      crown: Crown,
      zap: Zap,
      calendar: Calendar
    }
    return iconMap[iconName] || Trophy
  }

  const categories = [
    { value: "all", label: "All Categories" },
    { value: "running", label: "Running" },
    { value: "cycling", label: "Cycling" },
    { value: "tennis", label: "Tennis" },
    { value: "swimming", label: "Swimming" },
    { value: "fitness", label: "Fitness" },
    { value: "social", label: "Social" },
  ]

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case "Common":
        return "bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-300"
      case "Rare":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300"
      case "Epic":
        return "bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-300"
      case "Legendary":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-300"
    }
  }

  const filteredAchievements = transformedAchievements.filter((achievement) => {
    return selectedCategory === "all" || achievement.category === selectedCategory
  })

  const earnedAchievements = filteredAchievements.filter((a) => a.earned)
  const inProgressAchievements = filteredAchievements.filter((a) => !a.earned)

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-500">{error}</p>
        <Button onClick={fetchAchievements} className="mt-4">Retry</Button>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* User Stats */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-yellow-600" />
            Your Achievement Progress
          </CardTitle>
          <CardDescription>Track your sports journey and unlock new achievements</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-yellow-600">{userStats.totalAchievements}</div>
              <p className="text-sm text-muted-foreground">Achievements Earned</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600">{userStats.points}</div>
              <p className="text-sm text-muted-foreground">Total Points</p>
            </div>
            <div className="text-center">
              <Badge className="text-lg px-4 py-2 bg-gradient-to-r from-yellow-500 to-orange-500">
                {userStats.rank}
              </Badge>
              <p className="text-sm text-muted-foreground mt-2">Current Rank</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600">Level {userStats.level}</div>
              <div className="mt-2">
                <Progress value={(userStats.points / userStats.nextLevelPoints) * 100} className="h-2" />
                <p className="text-xs text-muted-foreground mt-1">
                  {userStats.nextLevelPoints - userStats.points} points to next level
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Category Filter */}
      <Card>
        <CardHeader>
          <CardTitle>Filter by Category</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <Button
                key={category.value}
                variant={selectedCategory === category.value ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(category.value)}
              >
                {category.label}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Achievements Tabs */}
      <Tabs defaultValue="earned" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="earned">Earned ({earnedAchievements.length})</TabsTrigger>
          <TabsTrigger value="progress">In Progress ({inProgressAchievements.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="earned" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {earnedAchievements.map((achievement) => (
              <Card key={achievement.id} className="relative overflow-hidden">
                <div className="absolute top-2 right-2">
                  <Badge className={getRarityColor(achievement.rarity)}>{achievement.rarity}</Badge>
                </div>
                <CardHeader className="text-center pb-4">
                  <div className="mx-auto mb-4 p-4 rounded-full bg-muted/50">
                    <achievement.icon className={`w-12 h-12 ${achievement.color}`} />
                  </div>
                  <CardTitle className="text-lg">{achievement.title}</CardTitle>
                  <CardDescription>{achievement.description}</CardDescription>
                </CardHeader>
                <CardContent className="text-center space-y-3">
                  <div className="flex items-center justify-center gap-4">
                    <div className="text-center">
                      <div className="text-xl font-bold text-yellow-600">+{achievement.points}</div>
                      <p className="text-xs text-muted-foreground">Points</p>
                    </div>
                    <div className="text-center">
                      <div className="text-sm font-medium">
                        {new Date(achievement.earnedDate!).toLocaleDateString()}
                      </div>
                      <p className="text-xs text-muted-foreground">Earned</p>
                    </div>
                  </div>
                  <Button variant="outline" size="sm" className="w-full bg-transparent">
                    Share Achievement
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="progress" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {inProgressAchievements.map((achievement) => (
              <Card key={achievement.id} className="relative overflow-hidden opacity-75">
                <div className="absolute top-2 right-2">
                  <Badge className={getRarityColor(achievement.rarity)}>{achievement.rarity}</Badge>
                </div>
                <CardHeader className="text-center pb-4">
                  <div className="mx-auto mb-4 p-4 rounded-full bg-muted/50">
                    <achievement.icon className={`w-12 h-12 ${achievement.color} opacity-60`} />
                  </div>
                  <CardTitle className="text-lg">{achievement.title}</CardTitle>
                  <CardDescription>{achievement.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-center">
                    <div className="text-xl font-bold text-yellow-600">+{achievement.points}</div>
                    <p className="text-xs text-muted-foreground">Points when earned</p>
                  </div>
                  {achievement.progress && (
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Progress</span>
                        <span>{achievement.progress}%</span>
                      </div>
                      <Progress value={achievement.progress} className="h-2" />
                    </div>
                  )}
                  <Button variant="outline" size="sm" className="w-full bg-transparent" disabled>
                    In Progress
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
