"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { CheckCircle, Circle, Lock, Play, Clock, Star, Trophy, Target, Zap, Loader2 } from "lucide-react"

interface LearningPathProps {
  sport: string
  skillLevel: string
}

export function LearningPath({ sport, skillLevel }: LearningPathProps) {
  const [lessons, setLessons] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5002/api'

  useEffect(() => {
    fetchLessons()
  }, [sport, skillLevel])

  const fetchLessons = async () => {
    try {
      setLoading(true)
      const response = await fetch(`${API_BASE}/lessons?sport=${sport}&skillLevel=${skillLevel}`)
      if (response.ok) {
        const data = await response.json()
        // Add UI state properties to each lesson
        const lessonsWithState = data.lessons.map((lesson: any, index: number) => ({
          ...lesson,
          completed: index < 2, // First 2 lessons completed for demo
          current: index === 2, // 3rd lesson is current
          locked: index >= 5, // Lessons 6+ are locked
          difficulty: index < 2 ? "Easy" : index < 5 ? "Medium" : "Hard"
        }))
        setLessons(lessonsWithState)
      } else {
        throw new Error('Failed to fetch lessons')
      }
    } catch (error) {
      setError('Failed to load lessons')
      console.error('Error fetching lessons:', error)
    } finally {
      setLoading(false)
    }
  }

  const completedLessons = lessons.filter((lesson) => lesson.completed).length
  const progressPercentage = lessons.length > 0 ? (completedLessons / lessons.length) * 100 : 0

  if (loading) {
    return (
      <div className="space-y-8">
        <Card>
          <CardContent className="pt-6 text-center">
            <Loader2 className="w-8 h-8 mx-auto mb-4 animate-spin text-primary" />
            <p className="text-muted-foreground">Loading your learning path...</p>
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
            <Button onClick={fetchLessons}>Retry</Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (lessons.length === 0) {
    return (
      <div className="space-y-8">
        <Card>
          <CardContent className="pt-6 text-center">
            <Target className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <p className="text-muted-foreground">No lessons available for {sport} at {skillLevel} level</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Progress Overview */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-5 h-5" />
                Learning Progress
              </CardTitle>
              <CardDescription>
                {completedLessons} of {lessons.length} lessons completed
              </CardDescription>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-primary">{Math.round(progressPercentage)}%</div>
              <div className="text-sm text-muted-foreground">Complete</div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Progress value={progressPercentage} className="h-3" />
          <div className="flex items-center justify-between mt-4">
            <Badge variant="secondary" className="flex items-center gap-1">
              <Trophy className="w-3 h-3" />
              {skillLevel.charAt(0).toUpperCase() + skillLevel.slice(1)} Level
            </Badge>
            <Badge variant="outline" className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {lessons.reduce((total, lesson) => total + (lesson.duration || 0), 0)} min total
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Lesson Path */}
      <div className="space-y-4">
        <h3 className="text-xl font-semibold">Your Learning Path</h3>
        <div className="space-y-4">
          {lessons.map((lesson, index) => (
            <Card
              key={lesson._id || lesson.id}
              className={`transition-all duration-300 ${
                lesson.current
                  ? "ring-2 ring-primary shadow-lg"
                  : lesson.completed
                    ? "bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-800"
                    : lesson.locked
                      ? "opacity-60"
                      : "hover:shadow-md hover:-translate-y-1"
              }`}
            >
              <CardHeader>
                <div className="flex items-center gap-4">
                  <div className="flex-shrink-0">
                    {lesson.completed ? (
                      <CheckCircle className="w-8 h-8 text-green-500" />
                    ) : lesson.locked ? (
                      <Lock className="w-8 h-8 text-muted-foreground" />
                    ) : lesson.current ? (
                      <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center animate-pulse">
                        <Play className="w-4 h-4 text-primary-foreground" />
                      </div>
                    ) : (
                      <Circle className="w-8 h-8 text-muted-foreground" />
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <CardTitle className="text-lg">{lesson.title}</CardTitle>
                      <Badge
                        variant={
                          lesson.difficulty === "Easy"
                            ? "secondary"
                            : lesson.difficulty === "Medium"
                              ? "default"
                              : "destructive"
                        }
                        className="text-xs"
                      >
                        {lesson.difficulty}
                      </Badge>
                    </div>
                    <CardDescription className="text-base">{lesson.description}</CardDescription>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Clock className="w-4 h-4" />
                        {lesson.duration} min
                      </div>
                    </div>
                    <Button
                      variant={lesson.current ? "default" : lesson.completed ? "secondary" : "outline"}
                      disabled={lesson.locked}
                      className="min-w-[100px]"
                    >
                      {lesson.completed ? (
                        <>
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Review
                        </>
                      ) : lesson.current ? (
                        <>
                          <Play className="w-4 h-4 mr-2" />
                          Continue
                        </>
                      ) : lesson.locked ? (
                        <>
                          <Lock className="w-4 h-4 mr-2" />
                          Locked
                        </>
                      ) : (
                        <>
                          <Play className="w-4 h-4 mr-2" />
                          Start
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </CardHeader>
            </Card>
          ))}
        </div>
      </div>

      {/* Next Steps */}
      <Card className="bg-gradient-to-r from-primary/10 via-accent/10 to-primary/10">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="w-5 h-5" />
            What's Next?
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <p className="text-muted-foreground">
              Complete your current lesson to unlock advanced techniques and drills.
            </p>
            <div className="flex gap-4">
              <Button className="flex items-center gap-2">
                <Play className="w-4 h-4" />
                Continue Learning
              </Button>
              <Button variant="outline" className="flex items-center gap-2 bg-transparent">
                <Star className="w-4 h-4" />
                Take Skill Test
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
