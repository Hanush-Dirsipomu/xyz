"use client"

import React, { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Droplets, Thermometer, Weight, Plus, Minus, Target, TrendingUp, Heart, Clock, Scale, Check } from "lucide-react"
import { toast } from 'react-toastify'

interface VitalTrackerProps {
  selectedDate: Date
}

export function VitalTracker({ selectedDate }: VitalTrackerProps) {
  const [hydrationInput, setHydrationInput] = useState("")
  const [weightInput, setWeightInput] = useState("")
  const [tempInput, setTempInput] = useState("")
  const [heartRateInput, setHeartRateInput] = useState("")

  const [vitalsData, setVitalsData] = useState({
    hydration: {
      current: 2.1,
      target: 3.0,
      logs: [
        { time: "7:00 AM", amount: 0.5, type: "Water" },
        { time: "10:30 AM", amount: 0.3, type: "Water" },
        { time: "1:00 PM", amount: 0.4, type: "Water" },
        { time: "3:30 PM", amount: 0.2, type: "Sports Drink" },
        { time: "5:45 PM", amount: 0.7, type: "Water" },
      ],
    },
    heartRate: {
      current: 72,
      readings: [
        { time: "9:00 AM", value: 68, type: "Resting" },
        { time: "11:30 AM", value: 85, type: "Light Activity" },
        { time: "2:15 PM", value: 72, type: "Resting" },
        { time: "6:00 PM", value: 145, type: "Workout" },
      ],
    },
    weight: {
      current: 70.2,
      trend: "stable",
      history: [
        { date: "Today", value: 70.2 },
        { date: "Yesterday", value: 70.1 },
        { date: "2 days ago", value: 70.3 },
        { date: "3 days ago", value: 70.0 },
      ],
    },
    bodyTemp: {
      current: 36.8,
      normal: true,
      lastReading: "8:00 AM",
    },
  })

  const addHydration = (amount: number) => {
    const newAmount = vitalsData.hydration.current + amount
    const currentTime = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })

    setVitalsData((prev) => ({
      ...prev,
      hydration: {
        ...prev.hydration,
        current: Math.round(newAmount * 10) / 10,
        logs: [...prev.hydration.logs, { time: currentTime, amount, type: "Water" }],
      },
    }))

    // Show success notification
    const event = new CustomEvent("showNotification", {
      detail: {
        type: "success",
        title: "Hydration Logged!",
        message: `Added ${amount}L of water. Keep it up! 💧`,
      },
    })
    window.dispatchEvent(event)

    console.log(`Added ${amount}L of water. Total: ${newAmount}L`)
  }

  const handleCustomHydration = () => {
    const amount = Number.parseFloat(hydrationInput)
    if (amount && amount > 0 && amount <= 2) {
      addHydration(amount)
      setHydrationInput("")
    } else {
      toast.error("Please enter a valid amount between 0.1 and 2.0 liters")
    }
  }

  const handleWeightLog = () => {
    const weight = Number.parseFloat(weightInput)
    if (weight && weight > 30 && weight < 200) {
      const currentDate = new Date().toLocaleDateString()

      setVitalsData((prev) => ({
        ...prev,
        weight: {
          ...prev.weight,
          current: weight,
          history: [{ date: "Today", value: weight }, ...prev.weight.history.slice(0, 3)],
        },
      }))

      setWeightInput("")

      // Show success notification
      const event = new CustomEvent("showNotification", {
        detail: {
          type: "success",
          title: "Weight Logged!",
          message: `Weight recorded: ${weight}kg`,
        },
      })
      window.dispatchEvent(event)

      console.log(`Weight logged: ${weight}kg`)
    } else {
      toast.error("Please enter a valid weight between 30 and 200 kg")
    }
  }

  const handleTempLog = () => {
    const temp = Number.parseFloat(tempInput)
    if (temp && temp >= 35 && temp <= 42) {
      const currentTime = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })

      setVitalsData((prev) => ({
        ...prev,
        bodyTemp: {
          current: temp,
          normal: temp >= 36.1 && temp <= 37.2,
          lastReading: currentTime,
        },
      }))

      setTempInput("")

      // Show notification based on temperature
      const isNormal = temp >= 36.1 && temp <= 37.2
      const event = new CustomEvent("showNotification", {
        detail: {
          type: isNormal ? "success" : "warning",
          title: "Temperature Recorded!",
          message: `Body temperature: ${temp}°C ${isNormal ? "(Normal)" : "(Check with healthcare provider if concerned)"}`,
        },
      })
      window.dispatchEvent(event)

      console.log(`Temperature logged: ${temp}°C`)
    } else {
      toast.error("Please enter a valid temperature between 35°C and 42°C")
    }
  }

  const handleHeartRateMeasure = () => {
    // Simulate heart rate measurement
    const simulatedHR = Math.floor(Math.random() * (85 - 60) + 60) // Random between 60-85
    const currentTime = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })

    setVitalsData((prev) => ({
      ...prev,
      heartRate: {
        current: simulatedHR,
        readings: [...prev.heartRate.readings, { time: currentTime, value: simulatedHR, type: "Manual" }],
      },
    }))

    // Show success notification
    const event = new CustomEvent("showNotification", {
      detail: {
        type: "info",
        title: "Heart Rate Measured!",
        message: `Current heart rate: ${simulatedHR} BPM`,
      },
    })
    window.dispatchEvent(event)

    console.log(`Heart rate measured: ${simulatedHR} BPM`)
  }

  const removeHydrationLog = (index: number) => {
    const logToRemove = vitalsData.hydration.logs[index]
    const newCurrent = Math.max(0, vitalsData.hydration.current - logToRemove.amount)

    setVitalsData((prev) => ({
      ...prev,
      hydration: {
        ...prev.hydration,
        current: Math.round(newCurrent * 10) / 10,
        logs: prev.hydration.logs.filter((_, i) => i !== index),
      },
    }))

    console.log(`Removed ${logToRemove.amount}L hydration log`)
  }

  return (
    <div className="space-y-8">
      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="w-5 h-5" />
            Quick Log
          </CardTitle>
          <CardDescription>Quickly log your vital signs</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label>Add Water (L)</Label>
              <div className="flex gap-2">
                <Input
                  type="number"
                  step="0.1"
                  placeholder="0.5"
                  value={hydrationInput}
                  onChange={(e) => setHydrationInput(e.target.value)}
                  className="flex-1"
                />
                <Button size="sm" onClick={handleCustomHydration}>
                  Add
                </Button>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Weight (kg)</Label>
              <div className="flex gap-2">
                <Input
                  type="number"
                  step="0.1"
                  placeholder="70.0"
                  value={weightInput}
                  onChange={(e) => setWeightInput(e.target.value)}
                />
                <Button size="sm" onClick={handleWeightLog}>
                  Log
                </Button>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Quick Hydration</Label>
              <div className="flex gap-1">
                <Button size="sm" variant="outline" onClick={() => addHydration(0.25)}>
                  250ml
                </Button>
                <Button size="sm" variant="outline" onClick={() => addHydration(0.5)}>
                  500ml
                </Button>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Heart Rate</Label>
              <Button className="w-full bg-transparent" variant="outline" onClick={handleHeartRateMeasure}>
                Measure Now
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Hydration Tracking */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Droplets className="w-5 h-5 text-cyan-500" />
            Hydration Tracking
          </CardTitle>
          <CardDescription>Monitor your daily water intake</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-3xl font-bold text-cyan-600">{vitalsData.hydration.current}L</div>
              <div className="text-sm text-muted-foreground">of {vitalsData.hydration.target}L target</div>
            </div>
            <div className="text-right">
              <div className="text-lg font-semibold">
                {Math.round((vitalsData.hydration.current / vitalsData.hydration.target) * 100)}%
              </div>
              <div className="text-sm text-muted-foreground">Complete</div>
            </div>
          </div>

          <Progress value={(vitalsData.hydration.current / vitalsData.hydration.target) * 100} className="h-3" />

          <div className="space-y-3">
            <h4 className="font-medium">Today's Intake</h4>
            <div className="space-y-2">
              {vitalsData.hydration.logs.map((log, index) => (
                <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <div className="flex items-center gap-3">
                    <Droplets className="w-4 h-4 text-cyan-500" />
                    <div>
                      <div className="font-medium text-sm">
                        {log.amount}L {log.type}
                      </div>
                      <div className="text-xs text-muted-foreground">{log.time}</div>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => removeHydrationLog(index)}>
                    <Minus className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Heart Rate Monitoring */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-red-500" />
            Heart Rate Monitoring
          </CardTitle>
          <CardDescription>Track your heart rate throughout the day</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid sm:grid-cols-3 gap-4 text-center">
            <div className="p-4 rounded-lg bg-red-50 dark:bg-red-950/20">
              <div className="text-2xl font-bold text-red-600">{vitalsData.heartRate.current}</div>
              <div className="text-sm text-muted-foreground">Current BPM</div>
            </div>
            <div className="p-4 rounded-lg bg-green-50 dark:bg-green-950/20">
              <div className="text-2xl font-bold text-green-600">65</div>
              <div className="text-sm text-muted-foreground">Resting BPM</div>
            </div>
            <div className="p-4 rounded-lg bg-orange-50 dark:bg-orange-950/20">
              <div className="text-2xl font-bold text-orange-600">185</div>
              <div className="text-sm text-muted-foreground">Max BPM</div>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="font-medium">Recent Readings</h4>
            <div className="space-y-2">
              {vitalsData.heartRate.readings.map((reading, index) => (
                <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <div className="flex items-center gap-3">
                    <Heart className="w-4 h-4 text-red-500" />
                    <div>
                      <div className="font-medium text-sm">{reading.value} BPM</div>
                      <div className="text-xs text-muted-foreground">{reading.type}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-muted-foreground flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {reading.time}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Weight & Body Composition */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Scale className="w-5 h-5 text-purple-500" />
              Weight Tracking
            </CardTitle>
            <CardDescription>Monitor your weight trends</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600">{vitalsData.weight.current} kg</div>
              <Badge
                variant={vitalsData.weight.trend === "stable" ? "secondary" : "default"}
                className="mt-2 capitalize"
              >
                {vitalsData.weight.trend}
              </Badge>
            </div>

            <div className="space-y-2">
              <h4 className="font-medium text-sm">Recent History</h4>
              {vitalsData.weight.history.map((entry, index) => (
                <div key={index} className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{entry.date}</span>
                  <span className="font-medium">{entry.value} kg</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Thermometer className="w-5 h-5 text-blue-500" />
              Body Temperature
            </CardTitle>
            <CardDescription>Monitor for signs of overtraining</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600">{vitalsData.bodyTemp.current}°C</div>
              <Badge variant={vitalsData.bodyTemp.normal ? "secondary" : "destructive"} className="mt-2">
                {vitalsData.bodyTemp.normal ? "Normal" : "Elevated"}
              </Badge>
            </div>

            <div className="text-center text-sm text-muted-foreground">
              Last reading: {vitalsData.bodyTemp.lastReading}
            </div>

            <div className="space-y-2">
              <Label>Record Temperature (°C)</Label>
              <div className="flex gap-2">
                <Input
                  type="number"
                  step="0.1"
                  placeholder="36.8"
                  value={tempInput}
                  onChange={(e) => setTempInput(e.target.value)}
                />
                <Button onClick={handleTempLog}>
                  <Check className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
