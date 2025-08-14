"use client"

import { useState } from "react"
import { Navigation } from "@/components/navigation"
import { HealthDashboard } from "@/components/health/health-dashboard"
import { VitalTracker } from "@/components/health/vital-tracker"
import { WorkoutLogger } from "@/components/health/workout-logger"
import { SleepMonitor } from "@/components/health/sleep-monitor"
import { RecoveryAnalytics } from "@/components/health/recovery-analytics"
import { WeeklySchedule } from "@/components/health/weekly-schedule"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Heart, Activity, Moon, TrendingUp, Calendar, Zap } from "lucide-react"

export default function HealthPage() {
  const [selectedDate, setSelectedDate] = useState(new Date())

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      <Navigation />

      <div className="pt-24 px-6 pb-16">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-red-100 dark:bg-red-900/20 text-red-700 dark:text-red-300 text-sm font-medium mb-4">
              <Heart className="w-4 h-4" />
              Stay on Top of Your Health
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">Health & Fitness Hub</h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Comprehensive health monitoring with personalized insights for optimal athletic performance.
            </p>
          </div>

          {/* Health Overview */}
          <div className="mb-12">
            <HealthDashboard selectedDate={selectedDate} />
          </div>

          {/* Main Content */}
          <Tabs defaultValue="vitals" className="space-y-8">
            <TabsList className="grid w-full grid-cols-6 max-w-3xl mx-auto">
              <TabsTrigger value="vitals" className="flex items-center gap-2">
                <Heart className="w-4 h-4" />
                Vitals
              </TabsTrigger>
              <TabsTrigger value="workouts" className="flex items-center gap-2">
                <Activity className="w-4 h-4" />
                Workouts
              </TabsTrigger>
              <TabsTrigger value="sleep" className="flex items-center gap-2">
                <Moon className="w-4 h-4" />
                Sleep
              </TabsTrigger>
              <TabsTrigger value="recovery" className="flex items-center gap-2">
                <Zap className="w-4 h-4" />
                Recovery
              </TabsTrigger>
              <TabsTrigger value="schedule" className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                Schedule
              </TabsTrigger>
              <TabsTrigger value="trends" className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                Trends
              </TabsTrigger>
            </TabsList>

            <TabsContent value="vitals">
              <VitalTracker selectedDate={selectedDate} />
            </TabsContent>

            <TabsContent value="workouts">
              <WorkoutLogger selectedDate={selectedDate} />
            </TabsContent>

            <TabsContent value="sleep">
              <SleepMonitor selectedDate={selectedDate} />
            </TabsContent>

            <TabsContent value="recovery">
              <RecoveryAnalytics />
            </TabsContent>

            <TabsContent value="schedule">
              <WeeklySchedule />
            </TabsContent>

            <TabsContent value="trends">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5" />
                    Health Trends
                  </CardTitle>
                  <CardDescription>Long-term health and fitness analytics</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-12 text-muted-foreground">
                    <TrendingUp className="w-16 h-16 mx-auto mb-4 opacity-50" />
                    <p>Track your health data for a few weeks to see trends</p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  )
}
