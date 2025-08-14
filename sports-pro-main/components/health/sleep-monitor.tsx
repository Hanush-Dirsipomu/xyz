"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Moon, Sun, Clock, TrendingUp, Bed, Coffee, Zap } from "lucide-react"

interface SleepMonitorProps {
  selectedDate: Date
}

export function SleepMonitor({ selectedDate }: SleepMonitorProps) {
  const sleepData = {
    lastNight: {
      duration: 7.5,
      quality: "Good",
      bedtime: "10:30 PM",
      wakeTime: "6:00 AM",
      deepSleep: 2.1,
      remSleep: 1.8,
      lightSleep: 3.6,
      efficiency: 88,
    },
    weeklyAverage: {
      duration: 7.2,
      quality: "Fair",
      efficiency: 85,
    },
    recommendations: [
      {
        title: "Optimize Bedtime",
        description: "Try going to bed 30 minutes earlier to reach your 8-hour target",
        priority: "high",
      },
      {
        title: "Reduce Screen Time",
        description: "Avoid screens 1 hour before bedtime for better sleep quality",
        priority: "medium",
      },
      {
        title: "Cool Environment",
        description: "Keep your bedroom temperature between 16-19°C for optimal sleep",
        priority: "low",
      },
    ],
  }

  const sleepStages = [
    { name: "Deep Sleep", duration: sleepData.lastNight.deepSleep, color: "bg-indigo-500", percentage: 28 },
    { name: "REM Sleep", duration: sleepData.lastNight.remSleep, color: "bg-purple-500", percentage: 24 },
    { name: "Light Sleep", duration: sleepData.lastNight.lightSleep, color: "bg-blue-500", percentage: 48 },
  ]

  const getQualityColor = (quality: string) => {
    switch (quality) {
      case "Excellent":
        return "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300"
      case "Good":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300"
      case "Fair":
        return "bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-300"
      case "Poor":
        return "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-300"
    }
  }

  return (
    <div className="space-y-8">
      {/* Sleep Overview */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Moon className="w-5 h-5 text-indigo-500" />
              Last Night's Sleep
            </CardTitle>
            <CardDescription>
              {sleepData.lastNight.bedtime} - {sleepData.lastNight.wakeTime}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-center">
              <div className="text-4xl font-bold text-indigo-600">{sleepData.lastNight.duration}h</div>
              <Badge className={getQualityColor(sleepData.lastNight.quality)}>{sleepData.lastNight.quality}</Badge>
            </div>

            <div className="grid grid-cols-2 gap-4 text-center">
              <div>
                <div className="text-lg font-semibold">{sleepData.lastNight.efficiency}%</div>
                <div className="text-sm text-muted-foreground">Efficiency</div>
              </div>
              <div>
                <div className="text-lg font-semibold">8.0h</div>
                <div className="text-sm text-muted-foreground">Target</div>
              </div>
            </div>

            <Progress value={(sleepData.lastNight.duration / 8) * 100} className="h-3" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-green-500" />
              Weekly Average
            </CardTitle>
            <CardDescription>Your sleep patterns this week</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-center">
              <div className="text-4xl font-bold text-green-600">{sleepData.weeklyAverage.duration}h</div>
              <Badge className={getQualityColor(sleepData.weeklyAverage.quality)}>
                {sleepData.weeklyAverage.quality}
              </Badge>
            </div>

            <div className="grid grid-cols-2 gap-4 text-center">
              <div>
                <div className="text-lg font-semibold">{sleepData.weeklyAverage.efficiency}%</div>
                <div className="text-sm text-muted-foreground">Avg Efficiency</div>
              </div>
              <div>
                <div className="text-lg font-semibold">7</div>
                <div className="text-sm text-muted-foreground">Nights Tracked</div>
              </div>
            </div>

            <Progress value={(sleepData.weeklyAverage.duration / 8) * 100} className="h-3" />
          </CardContent>
        </Card>
      </div>

      {/* Sleep Stages */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bed className="w-5 h-5 text-purple-500" />
            Sleep Stages Breakdown
          </CardTitle>
          <CardDescription>How your sleep was distributed last night</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <div className="grid sm:grid-cols-3 gap-4">
              {sleepStages.map((stage, index) => (
                <div key={index} className="text-center">
                  <div
                    className={`w-16 h-16 mx-auto rounded-full ${stage.color} flex items-center justify-center mb-3`}
                  >
                    <span className="text-white font-bold">{stage.percentage}%</span>
                  </div>
                  <div className="font-medium">{stage.name}</div>
                  <div className="text-sm text-muted-foreground">{stage.duration}h</div>
                </div>
              ))}
            </div>

            <div className="space-y-3">
              {sleepStages.map((stage, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">{stage.name}</span>
                    <span>
                      {stage.duration}h ({stage.percentage}%)
                    </span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div className={`${stage.color} h-2 rounded-full`} style={{ width: `${stage.percentage}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Sleep Schedule */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-orange-500" />
            Sleep Schedule
          </CardTitle>
          <CardDescription>Your bedtime and wake time patterns</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid sm:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-4 rounded-lg bg-indigo-50 dark:bg-indigo-950/20">
                <Moon className="w-8 h-8 text-indigo-500" />
                <div>
                  <div className="font-semibold">Bedtime</div>
                  <div className="text-2xl font-bold">{sleepData.lastNight.bedtime}</div>
                  <div className="text-sm text-muted-foreground">Last night</div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-3 p-4 rounded-lg bg-orange-50 dark:bg-orange-950/20">
                <Sun className="w-8 h-8 text-orange-500" />
                <div>
                  <div className="font-semibold">Wake Time</div>
                  <div className="text-2xl font-bold">{sleepData.lastNight.wakeTime}</div>
                  <div className="text-sm text-muted-foreground">This morning</div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 flex gap-2">
            <Button variant="outline" className="flex items-center gap-2 bg-transparent">
              <Bed className="w-4 h-4" />
              Log Sleep
            </Button>
            <Button variant="outline" className="flex items-center gap-2 bg-transparent">
              <Coffee className="w-4 h-4" />
              Set Bedtime Reminder
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Sleep Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-yellow-500" />
            Sleep Optimization Tips
          </CardTitle>
          <CardDescription>Personalized recommendations to improve your sleep quality</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {sleepData.recommendations.map((rec, index) => (
              <div
                key={index}
                className={`p-4 rounded-lg border-l-4 ${
                  rec.priority === "high"
                    ? "border-red-500 bg-red-50 dark:bg-red-950/20"
                    : rec.priority === "medium"
                      ? "border-orange-500 bg-orange-50 dark:bg-orange-950/20"
                      : "border-green-500 bg-green-50 dark:bg-green-950/20"
                }`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="font-medium">{rec.title}</div>
                    <div className="text-sm text-muted-foreground mt-1">{rec.description}</div>
                  </div>
                  <Badge
                    variant={
                      rec.priority === "high" ? "destructive" : rec.priority === "medium" ? "default" : "secondary"
                    }
                    className="capitalize"
                  >
                    {rec.priority}
                  </Badge>
                </div>
              </div>
            ))}
          </div>

          <div className="flex gap-2 mt-6">
            <Button>Apply Recommendations</Button>
            <Button variant="outline">Set Sleep Goals</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
