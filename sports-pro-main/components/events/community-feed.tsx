"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Heart, MessageCircle, Share2, Trophy, Target, TrendingUp, Plus } from "lucide-react"
import { getAuthToken } from "@/lib/api"

export function CommunityFeed() {
  const [newPost, setNewPost] = useState("")
  const [postType, setPostType] = useState("discussion")
  const [selectedSport, setSelectedSport] = useState("")
  const [userLikes, setUserLikes] = useState<string[]>([])
  const [posts, setPosts] = useState<any[]>([])
  const [loading, setLoading] = useState<boolean>(false)
  const [creating, setCreating] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)
  const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api'

  const sports = [
    "Football", "Basketball", "Tennis", "Swimming", "Running", 
    "Cycling", "Gym/Fitness", "Yoga", "Boxing", "Golf", "Other"
  ]

  // Fetch feed
  useEffect(() => {
    let cancelled = false
    async function loadFeed() {
      setLoading(true)
      setError(null)
      try {
        const token = getAuthToken()
        const res = await fetch(`${API_BASE}/community/feed`, {
          headers: token ? { 'Authorization': `Bearer ${token}` } : {}
        })
        if (!res.ok) throw new Error('Failed to load feed')
        const data = await res.json()
        if (!cancelled) setPosts(data.feed || [])
      } catch (e: any) {
        if (!cancelled) setError(e.message || 'Error loading feed')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    loadFeed()
    return () => { cancelled = true }
  }, [API_BASE])

  const submitPost = async () => {
    if (!newPost.trim()) return
    setCreating(true)
    try {
      const token = getAuthToken()
      const postData = {
        type: postType,
        content: newPost.trim(),
        sport: selectedSport || undefined,
        tags: selectedSport ? [selectedSport] : []
      }
      
      const res = await fetch(`${API_BASE}/community/feed`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        },
        body: JSON.stringify(postData)
      })
      if (res.ok) {
        const data = await res.json()
        setPosts(prev => [data.post, ...prev])
        setNewPost('')
        setPostType('discussion')
        setSelectedSport('')
      }
    } finally {
      setCreating(false)
    }
  }

  const toggleLike = async (postId: string) => {
    const liked = userLikes.includes(postId)
    setUserLikes(prev => liked ? prev.filter(id => id !== postId) : [...prev, postId])
    // optimistic server call
    try {
      const token = getAuthToken()
      if (!liked) {
        await fetch(`${API_BASE}/community/feed/${postId}/like`, {
          method: 'POST',
          headers: token ? { 'Authorization': `Bearer ${token}` } : {}
        })
      }
    } catch { /* ignore */ }
  }

  const getPostTypeColor = (type: string) => {
    switch (type) {
      case "achievement":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300"
      case "progress":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300"
      case "social":
        return "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300"
      case "event":
        return "bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-300"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-300"
    }
  }

  const getLevelColor = (level: string) => {
    switch (level) {
      case "Pro Athlete":
        return "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300"
      case "Advanced":
        return "bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-300"
      case "Intermediate":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300"
      case "Beginner":
        return "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-300"
    }
  }

  return (
    <div className="space-y-6">
      {/* Create Post */}
  <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="w-5 h-5" />
            Share Your Journey
          </CardTitle>
          <CardDescription>Share achievements, ask questions, or connect with the community</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea
            placeholder="What's on your mind? Share your latest achievement, ask for advice, or connect with fellow athletes..."
            value={newPost}
            onChange={(e) => setNewPost(e.target.value)}
            className="min-h-[100px]"
          />
          <div className="flex justify-between items-center">
            <div className="flex gap-2">
              <select
                value={postType}
                onChange={(e) => setPostType(e.target.value)}
                className="px-3 py-2 border rounded-md text-sm"
              >
                <option value="discussion">Discussion</option>
                <option value="achievement">Achievement</option>
                <option value="progress">Progress</option>
                <option value="event">Event</option>
                <option value="social">Social</option>
              </select>
              <select
                value={selectedSport}
                onChange={(e) => setSelectedSport(e.target.value)}
                className="px-3 py-2 border rounded-md text-sm"
              >
                <option value="">All Sports</option>
                {sports.map((sport) => (
                  <option key={sport} value={sport.toLowerCase()}>
                    {sport}
                  </option>
                ))}
              </select>
            </div>
            <Button disabled={!newPost.trim() || creating} onClick={submitPost}>
              {creating ? 'Posting...' : 'Post'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Community Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6 text-center">
            <TrendingUp className="w-8 h-8 mx-auto mb-2 text-blue-600" />
            <div className="text-2xl font-bold">{posts.length}</div>
            <p className="text-sm text-muted-foreground">Total Posts</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <Trophy className="w-8 h-8 mx-auto mb-2 text-yellow-600" />
            <div className="text-2xl font-bold">{posts.filter(p => p.type === 'achievement').length}</div>
            <p className="text-sm text-muted-foreground">Achievements Shared</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <MessageCircle className="w-8 h-8 mx-auto mb-2 text-green-600" />
            <div className="text-2xl font-bold">{posts.reduce((sum, p) => sum + (Array.isArray(p.comments) ? p.comments.length : 0), 0)}</div>
            <p className="text-sm text-muted-foreground">Total Comments</p>
          </CardContent>
        </Card>
      </div>

      {/* Feed */}
      <div className="space-y-6">
        {loading && <p className="text-sm text-muted-foreground">Loading feed...</p>}
        {error && !loading && <p className="text-sm text-red-500">{error}</p>}
        {!loading && !error && posts.map((post) => (
          <Card key={post.id} className="hover:shadow-md transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <Avatar className="w-12 h-12">
                    <AvatarImage src={(post.user && (post.user.avatar)) || "/placeholder.svg"} />
                    <AvatarFallback>{(post.user && (post.user.name || post.user.userName) || 'U').charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-semibold">{(post.user && (post.user.name || post.user.userName)) || 'User'}</h4>
                      {post.user?.level && <Badge className={getLevelColor(post.user.level)} variant="secondary">{post.user.level}</Badge>}
                    </div>
                    <p className="text-sm text-muted-foreground">{new Date(post.timestamp || post.createdAt).toLocaleString()}</p>
                  </div>
                </div>
                {post.type && <Badge className={getPostTypeColor(post.type)}>{post.type}</Badge>}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm leading-relaxed">{post.content}</p>

              {post.achievement && (
                <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg">
                  <post.achievement.icon className={`w-5 h-5 ${post.achievement.color}`} />
                  <span className="font-medium">{post.achievement.title}</span>
                </div>
              )}

              {post.image && (
                <img
                  src={post.image || "/placeholder.svg"}
                  alt="Post image"
                  className="w-full h-64 object-cover rounded-lg"
                />
              )}

              {Array.isArray(post.tags) && post.tags.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {post.tags.map((tag: string, index: number) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      #{tag}
                    </Badge>
                  ))}
                </div>
              )}

              <div className="flex items-center justify-between pt-2 border-t">
                <div className="flex items-center gap-4">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="flex items-center gap-2"
                    onClick={() => toggleLike(post.id)}
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        userLikes.includes(post.id) ? "fill-red-500 text-red-500" : "text-muted-foreground"
                      }`}
                    />
                    <span>{post.likes ? (Array.isArray(post.likes) ? post.likes.length : post.likes) : 0}</span>
                  </Button>
                  <Button variant="ghost" size="sm" className="flex items-center gap-2">
                    <MessageCircle className="w-4 h-4" />
                    <span>{Array.isArray(post.comments) ? post.comments.length : (post.comments || 0)}</span>
                  </Button>
                  <Button variant="ghost" size="sm" className="flex items-center gap-2">
                    <Share2 className="w-4 h-4" />
                    Share
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
