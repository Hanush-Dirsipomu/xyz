"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { AlertTriangle, CheckCircle, XCircle, Lightbulb, Play, BookOpen, Target, Loader2 } from "lucide-react"

interface CommonMistakesProps {
  sport: string
  skillLevel: string
}

export function CommonMistakes({ sport, skillLevel }: CommonMistakesProps) {
  const [mistakes, setMistakes] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5002/api'

  useEffect(() => {
    fetchMistakes()
  }, [sport, skillLevel])

  const fetchMistakes = async () => {
    try {
      setLoading(true)
      const response = await fetch(`${API_BASE}/lessons?sport=${sport}&skillLevel=${skillLevel}`)
      if (response.ok) {
        const data = await response.json()
        // Generate common mistakes based on lessons
        const mistakeData = data.lessons.map((lesson: any, index: number) => {
          const mistakeTypes = [
            {
              id: lesson._id || lesson.id,
              title: `Poor ${lesson.title.split(' ').slice(-2).join(' ')}`,
              description: `Many ${skillLevel} players struggle with ${lesson.title.toLowerCase()}, leading to poor performance.`,
              impact: index < 2 ? "High" : index < 4 ? "Medium" : "Low",
              frequency: index < 2 ? "Very Common" : index < 4 ? "Common" : "Occasional",
              solution: `Focus on ${lesson.description.toLowerCase()}. Practice regularly and get feedback from coaches.`,
              videoTip: `${lesson.title} Masterclass`,
              category: lesson.title.includes('Control') ? "Ball Control" : 
                       lesson.title.includes('Pass') ? "Passing" :
                       lesson.title.includes('Shoot') ? "Shooting" :
                       lesson.title.includes('Defend') ? "Defense" : "Technical Skills"
            }
          ]
          return mistakeTypes[0]
        })
        setMistakes(mistakeData)
      } else {
        throw new Error('Failed to fetch mistakes')
      }
    } catch (error) {
      setError('Failed to load common mistakes')
      console.error('Error fetching mistakes:', error)
    } finally {
      setLoading(false)
    }
  }

  const handlePracticeDrill = (mistake: any) => {
    console.log(`Starting practice drill for: ${mistake.title}`)
    // In a real app, this would navigate to practice drills
  }

  const handleWatchVideo = (mistake: any) => {
    console.log(`Watching video for: ${mistake.videoTip}`)
    // In a real app, this would open video tutorials
  }

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case "High":
        return "text-red-500 bg-red-50 dark:bg-red-950/20"
      case "Medium":
        return "text-orange-500 bg-orange-50 dark:bg-orange-950/20"
      case "Low":
        return "text-green-500 bg-green-50 dark:bg-green-950/20"
      default:
        return "text-gray-500 bg-gray-50 dark:bg-gray-950/20"
    }
  }

  const getFrequencyColor = (frequency: string) => {
    switch (frequency) {
      case "Very Common":
        return "destructive"
      case "Common":
        return "default"
      case "Occasional":
        return "secondary"
      default:
        return "outline"
    }
  }

  if (loading) {
    return (
      <div className="space-y-8">
        <Card>
          <CardContent className="pt-6 text-center">
            <Loader2 className="w-8 h-8 mx-auto mb-4 animate-spin text-primary" />
            <p className="text-muted-foreground">Loading common mistakes...</p>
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
            <Button onClick={fetchMistakes}>Retry</Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (mistakes.length === 0) {
    return (
      <div className="space-y-8">
        <Card>
          <CardContent className="pt-6 text-center">
            <AlertTriangle className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <p className="text-muted-foreground">No common mistakes available for {sport} at {skillLevel} level</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" />
            Common Mistakes & Solutions
          </CardTitle>
          <CardDescription>Learn from typical errors and improve your game faster</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid sm:grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-red-500 mb-1">{mistakes.length}</div>
              <div className="text-sm text-muted-foreground">Key Mistakes</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-blue-500 mb-1">{skillLevel}</div>
              <div className="text-sm text-muted-foreground">Your Level</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-green-500 mb-1">100%</div>
              <div className="text-sm text-muted-foreground">Fixable</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Mistakes List */}
      <div className="space-y-6">
        {mistakes.map((mistake, index) => (
          <Card key={mistake.id} className="hover:shadow-lg transition-all duration-300">
            <CardHeader>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <XCircle className="w-5 h-5 text-red-500" />
                    <CardTitle className="text-lg">{mistake.title}</CardTitle>
                  </div>
                  <CardDescription className="text-base">{mistake.description}</CardDescription>
                </div>
                <div className="flex flex-col gap-2">
                  <Badge variant={getFrequencyColor(mistake.frequency)}>{mistake.frequency}</Badge>
                  <Badge className={getImpactColor(mistake.impact)}>{mistake.impact} Impact</Badge>
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              {/* Solution */}
              <div className="p-4 rounded-lg bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800">
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
                  <div>
                    <div className="font-medium text-green-700 dark:text-green-300 mb-1">Solution</div>
                    <p className="text-green-600 dark:text-green-400 text-sm">{mistake.solution}</p>
                  </div>
                </div>
              </div>

              {/* Category and Actions */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Target className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Category: {mistake.category}</span>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => handleWatchVideo(mistake)}>
                    <Play className="w-4 h-4 mr-2" />
                    {mistake.videoTip}
                  </Button>
                  <Button size="sm" onClick={() => handlePracticeDrill(mistake)}>
                    <Lightbulb className="w-4 h-4 mr-2" />
                    Practice Drill
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Prevention Tips */}
      <Card className="bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-950/20 dark:to-cyan-950/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="w-5 h-5" />
            Prevention Tips
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <h4 className="font-medium">During Practice</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Focus on quality over quantity</li>
                <li>• Practice at game speed gradually</li>
                <li>• Get feedback from coaches</li>
                <li>• Record yourself training</li>
              </ul>
            </div>
            <div className="space-y-2">
              <h4 className="font-medium">During Games</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Stay calm under pressure</li>
                <li>• Think one step ahead</li>
                <li>• Communicate with teammates</li>
                <li>• Learn from every mistake</li>
              </ul>
            </div>
          </div>
          <div className="flex gap-4 mt-6">
            <Button>
              <BookOpen className="w-4 h-4 mr-2" />
              Complete Guide
            </Button>
            <Button variant="outline">
              <Play className="w-4 h-4 mr-2" />
              Watch Examples
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
