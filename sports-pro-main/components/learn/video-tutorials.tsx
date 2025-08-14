"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Play, Eye, ThumbsUp, Star, BookOpen, Filter, Search, Loader2 } from "lucide-react"
import { Input } from "@/components/ui/input"

interface VideoTutorialsProps {
  sport: string
  skillLevel: string
}

export function VideoTutorials({ sport, skillLevel }: VideoTutorialsProps) {
  const [videos, setVideos] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedDifficulty, setSelectedDifficulty] = useState("all")
  const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5002/api'

  useEffect(() => {
    fetchVideos()
  }, [sport, skillLevel])

  const fetchVideos = async () => {
    try {
      setLoading(true)
      const response = await fetch(`${API_BASE}/lessons?sport=${sport}&skillLevel=${skillLevel}`)
      if (response.ok) {
        const data = await response.json()
        // Convert lessons to video format with mock data for demo
        const videoData = data.lessons.map((lesson: any, index: number) => ({
          id: lesson._id || lesson.id,
          title: lesson.title,
          description: lesson.description,
          duration: `${lesson.duration}:00`,
          views: `${Math.floor(Math.random() * 200 + 50)}K`,
          likes: `${Math.floor(Math.random() * 5 + 1)}.${Math.floor(Math.random() * 9)}K`,
          difficulty: index < 2 ? "Beginner" : index < 5 ? "Intermediate" : "Advanced",
          thumbnail: "/placeholder.svg?height=200&width=300",
          instructor: `Coach ${['Martinez', 'Silva', 'Thompson', 'Jones', 'Wilson'][index % 5]}`,
          rating: (4.5 + Math.random() * 0.5).toFixed(1),
          videoUrl: lesson.videoUrl,
          content: lesson.content
        }))
        setVideos(videoData)
      } else {
        throw new Error('Failed to fetch videos')
      }
    } catch (error) {
      setError('Failed to load videos')
      console.error('Error fetching videos:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredVideos = videos.filter(video => {
    const matchesSearch = video.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         video.description.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesDifficulty = selectedDifficulty === "all" || video.difficulty === selectedDifficulty
    return matchesSearch && matchesDifficulty
  })

  const handleWatchVideo = (video: any) => {
    if (video.videoUrl) {
      window.open(video.videoUrl, '_blank')
    } else {
      // Show video content in a modal or expand the card
      console.log('Video content:', video.content)
    }
  }

  if (loading) {
    return (
      <div className="space-y-8">
        <Card>
          <CardContent className="pt-6 text-center">
            <Loader2 className="w-8 h-8 mx-auto mb-4 animate-spin text-primary" />
            <p className="text-muted-foreground">Loading video tutorials...</p>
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
            <Button onClick={fetchVideos}>Retry</Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (videos.length === 0) {
    return (
      <div className="space-y-8">
        <Card>
          <CardContent className="pt-6 text-center">
            <BookOpen className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <p className="text-muted-foreground">No video tutorials available for {sport} at {skillLevel} level</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Search and Filter */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="w-5 h-5" />
            Video Library
          </CardTitle>
          <CardDescription>Expert tutorials and training videos for {sport}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input 
                  placeholder="Search tutorials..." 
                  className="pl-10" 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <select
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value)}
              className="px-3 py-2 border rounded-md text-sm"
            >
              <option value="all">All Levels</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Video Grid */}
      <div className="grid md:grid-cols-2 gap-8">
        {filteredVideos.map((video) => (
          <Card key={video.id} className="group hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
            <div className="relative overflow-hidden rounded-t-lg">
              <img
                src={video.thumbnail || "/placeholder.svg"}
                alt={video.title}
                className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors duration-300" />
              <div className="absolute inset-0 flex items-center justify-center">
                <Button
                  size="lg"
                  className="rounded-full w-16 h-16 bg-white/90 hover:bg-white text-black hover:text-black shadow-lg group-hover:scale-110 transition-all duration-300"
                  onClick={() => handleWatchVideo(video)}
                >
                  <Play className="w-6 h-6 ml-1" />
                </Button>
              </div>
              <div className="absolute top-4 right-4">
                <Badge className="bg-black/70 text-white">{video.duration}</Badge>
              </div>
              <div className="absolute top-4 left-4">
                <Badge
                  variant={
                    video.difficulty === "Beginner"
                      ? "secondary"
                      : video.difficulty === "Intermediate"
                        ? "default"
                        : "destructive"
                  }
                >
                  {video.difficulty}
                </Badge>
              </div>
            </div>

            <CardHeader>
              <div className="flex items-start justify-between gap-2">
                <CardTitle className="text-lg leading-tight">{video.title}</CardTitle>
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  {video.rating}
                </div>
              </div>
              <CardDescription className="text-base">{video.description}</CardDescription>
            </CardHeader>

            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                  <span className="font-medium">{video.instructor}</span>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1">
                      <Eye className="w-4 h-4" />
                      {video.views}
                    </div>
                    <div className="flex items-center gap-1">
                      <ThumbsUp className="w-4 h-4" />
                      {video.likes}
                    </div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button className="flex-1" onClick={() => handleWatchVideo(video)}>
                    <Play className="w-4 h-4 mr-2" />
                    Watch Now
                  </Button>
                  <Button variant="outline" size="icon">
                    <BookOpen className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Load More */}
      {filteredVideos.length > 0 && (
        <div className="text-center">
          <Button variant="outline" size="lg" className="px-8 bg-transparent">
            Load More Videos
          </Button>
        </div>
      )}

      {/* No Results */}
      {filteredVideos.length === 0 && videos.length > 0 && (
        <div className="text-center py-12">
          <Search className="w-16 h-16 mx-auto mb-4 opacity-50" />
          <p className="text-muted-foreground">No videos match your search criteria</p>
          <Button variant="outline" onClick={() => { setSearchTerm(""); setSelectedDifficulty("all") }} className="mt-4">
            Clear Filters
          </Button>
        </div>
      )}
    </div>
  )
}
