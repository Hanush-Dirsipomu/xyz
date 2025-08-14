"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Heart, Droplets, Moon, Zap, Activity, Timer, TrendingUp, AlertTriangle } from "lucide-react"

interface HealthDashboardProps {
  selectedDate: Date
}

export function HealthDashboard({ selectedDate }: HealthDashboardProps) {
  const [healthData, setHealthData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api'

  useEffect(() => {
    fetchHealthData()
  }, [selectedDate])

  const fetchHealthData = async () => {
    try {
      setLoading(true)
      const token = localStorage.getItem('token')
      const dateStr = selectedDate.toISOString().split('T')[0]
      
      const response = await fetch(`${API_BASE}/health-new/daily/${dateStr}`, {
        headers: token ? { 'Authorization': `Bearer ${token}` } : {}
      })
      
      if (response.ok) {
        const data = await response.json()
        setHealthData(data.health)
      } else {
        throw new Error('Failed to fetch health data')
      }
    } catch (error) {
      setError('Failed to load health data')
      console.error('Error fetching health:', error)
    } finally {
      setLoading(false)
    }
  }

  const healthMetrics = healthData || {
    heartRate: { current: 0, resting: 65, max: 185, zone: "Resting" },
    hydration: { current: 0, target: 3.0, percentage: 0 },
    sleep: { lastNight: 0, target: 8.0, quality: "Unknown" },
    recovery: { score: 0, status: "Unknown", trend: "stable" },
    steps: { current: 0, target: 10000, percentage: 0 },
    calories: { burned: 0, target: 2400, percentage: 0 },
  }

  const getZoneColor = (zone: string) => {
    switch (zone) {
      case "Resting":
        return "text-green-500"
      case "Fat Burn":
        return "text-blue-500"
      case "Cardio":
        return "text-orange-500"
      case "Peak":
        return "text-red-500"
      default:
        return "text-gray-500"
    }
  }

  const getRecoveryColor = (score: number) => {
    if (score >= 80) return "text-green-500"
    if (score >= 60) return "text-orange-500"
    return "text-red-500"
  }

  if (loading) {
    return (
      <div className="space-y-8">
        <Card>
          <CardContent className="pt-6 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
            <p className="mt-2 text-muted-foreground">Loading health data...</p>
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
            <Button onClick={fetchHealthData} className="mt-2">Retry</Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Quick Health Status */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Today's Health Overview</CardTitle>
              <CardDescription>
                {selectedDate.toLocaleDateString("en-US", {
                  weekday: "long",
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </CardDescription>
            </div>
            <Badge
              className={`${getRecoveryColor(healthMetrics.recovery.score)} bg-transparent border-current`}
              variant="outline"
            >
              Recovery: {healthMetrics.recovery.score}%
            </Badge>
          </div>
        </CardHeader>
      </Card>

      {/* Key Metrics */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Heart Rate */}
        <Card className="hover:shadow-lg transition-all duration-300">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-lg bg-red-50 dark:bg-red-950/20 flex items-center justify-center">
                <Heart className="w-5 h-5 text-red-500" />
              </div>
              <Badge className={`${getZoneColor(healthMetrics.heartRate.zone)} bg-transparent border-current`}>
                {healthMetrics.heartRate.zone}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div>
                <div className="text-2xl font-bold">{healthMetrics.heartRate.current}</div>
                <div className="text-sm text-muted-foreground">bpm (current)</div>
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <div className="font-medium">{healthMetrics.heartRate.resting}</div>
                  <div className="text-muted-foreground">Resting</div>
                </div>
                <div>
                  <div className="font-medium">{healthMetrics.heartRate.max}</div>
                  <div className="text-muted-foreground">Max</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Hydration */}
        <Card className="hover:shadow-lg transition-all duration-300">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-lg bg-cyan-50 dark:bg-cyan-950/20 flex items-center justify-center">
                <Droplets className="w-5 h-5 text-cyan-500" />
              </div>
              <Badge variant={healthMetrics.hydration.percentage >= 80 ? "default" : "secondary"}>
                {healthMetrics.hydration.percentage}%
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div>
                <div className="text-2xl font-bold">{healthMetrics.hydration.current}L</div>
                <div className="text-sm text-muted-foreground">of {healthMetrics.hydration.target}L target</div>
              </div>
              <Progress value={healthMetrics.hydration.percentage} className="h-2" />
              <div className="text-sm text-muted-foreground">
                {(healthMetrics.hydration.target - healthMetrics.hydration.current).toFixed(1)}L remaining
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Sleep */}
        <Card className="hover:shadow-lg transition-all duration-300">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-lg bg-indigo-50 dark:bg-indigo-950/20 flex items-center justify-center">
                <Moon className="w-5 h-5 text-indigo-500" />
              </div>
              <Badge
                variant={
                  healthMetrics.sleep.quality === "Excellent"
                    ? "default"
                    : healthMetrics.sleep.quality === "Good"
                      ? "secondary"
                      : "destructive"
                }
              >
                {healthMetrics.sleep.quality}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div>
                <div className="text-2xl font-bold">{healthMetrics.sleep.lastNight}h</div>
                <div className="text-sm text-muted-foreground">last night</div>
              </div>
              <Progress value={(healthMetrics.sleep.lastNight / healthMetrics.sleep.target) * 100} className="h-2" />
              <div className="text-sm text-muted-foreground">Target: {healthMetrics.sleep.target}h</div>
            </div>
          </CardContent>
        </Card>

        {/* Activity */}
        <Card className="hover:shadow-lg transition-all duration-300">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-lg bg-green-50 dark:bg-green-950/20 flex items-center justify-center">
                <Activity className="w-5 h-5 text-green-500" />
              </div>
              <Badge variant={healthMetrics.steps.percentage >= 80 ? "default" : "secondary"}>
                {healthMetrics.steps.percentage}%
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div>
                <div className="text-2xl font-bold">{healthMetrics.steps.current.toLocaleString()}</div>
                <div className="text-sm text-muted-foreground">steps today</div>
              </div>
              <Progress value={healthMetrics.steps.percentage} className="h-2" />
              <div className="text-sm text-muted-foreground">
                {(healthMetrics.steps.target - healthMetrics.steps.current).toLocaleString()} steps to goal
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Recovery */}
        <Card className="hover:shadow-lg transition-all duration-300">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-lg bg-purple-50 dark:bg-purple-950/20 flex items-center justify-center">
                <Zap className="w-5 h-5 text-purple-500" />
              </div>
              <div className="flex items-center gap-1">
                <TrendingUp className="w-3 h-3 text-green-500" />
                <span className="text-sm text-green-500 capitalize">{healthMetrics.recovery.trend}</span>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div>
                <div className={`text-2xl font-bold ${getRecoveryColor(healthMetrics.recovery.score)}`}>
                  {healthMetrics.recovery.score}%
                </div>
                <div className="text-sm text-muted-foreground">recovery score</div>
              </div>
              <Progress value={healthMetrics.recovery.score} className="h-2" />
              <div className="text-sm text-muted-foreground">Status: {healthMetrics.recovery.status}</div>
            </div>
          </CardContent>
        </Card>

        {/* Calories */}
        <Card className="hover:shadow-lg transition-all duration-300">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-lg bg-orange-50 dark:bg-orange-950/20 flex items-center justify-center">
                <Timer className="w-5 h-5 text-orange-500" />
              </div>
              <Badge variant={healthMetrics.calories.percentage >= 90 ? "default" : "secondary"}>
                {healthMetrics.calories.percentage}%
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div>
                <div className="text-2xl font-bold">{healthMetrics.calories.burned}</div>
                <div className="text-sm text-muted-foreground">calories burned</div>
              </div>
              <Progress value={healthMetrics.calories.percentage} className="h-2" />
              <div className="text-sm text-muted-foreground">
                {healthMetrics.calories.target - healthMetrics.calories.burned} to daily goal
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Health Alerts */}
      <Card className="border-orange-200 dark:border-orange-800 bg-orange-50 dark:bg-orange-950/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-orange-700 dark:text-orange-300">
            <AlertTriangle className="w-5 h-5" />
            Health Recommendations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <Droplets className="w-4 h-4 text-cyan-500 mt-0.5" />
              <div>
                <div className="font-medium text-sm">Increase Hydration</div>
                <div className="text-sm text-muted-foreground">
                  You're 30% below your daily water intake goal. Drink 900ml more water today.
                </div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Moon className="w-4 h-4 text-indigo-500 mt-0.5" />
              <div>
                <div className="font-medium text-sm">Optimize Sleep Schedule</div>
                <div className="text-sm text-muted-foreground">
                  Try going to bed 30 minutes earlier to reach your 8-hour sleep target.
                </div>
              </div>
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            <Button size="sm">Set Reminders</Button>
            <Button variant="outline" size="sm">
              View All Tips
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
