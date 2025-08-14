"use client"

import { useState, useEffect, useMemo } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Calendar, MapPin, Users, Clock, Heart, Share2 } from "lucide-react"
import { getAuthToken } from "@/lib/api"

interface EventsGridProps {
  searchQuery: string
  selectedSport: string
  eventType: string
  location: string
}

export function EventsGrid({ searchQuery, selectedSport, eventType, location }: EventsGridProps) {
  const [favorites, setFavorites] = useState<string[]>([])
  const [registered, setRegistered] = useState<string[]>([])
  const [rawEvents, setRawEvents] = useState<any[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api'

  // Fetch events whenever filters change (light debounce not strictly needed now)
  useEffect(() => {
    let cancelled = false
    async function fetchEvents() {
      setLoading(true)
      setError(null)
      try {
        const params = new URLSearchParams()
        if (selectedSport && selectedSport !== 'all') params.append('sport', selectedSport)
        if (eventType && eventType !== 'all') params.append('category', eventType)
        if (location && location !== 'all') params.append('location', location)
        const res = await fetch(`${API_BASE}/events?${params.toString()}`)
        if (!res.ok) throw new Error('Failed to load events')
        const data = await res.json()
        if (!cancelled) setRawEvents(data.events || [])
      } catch (e: any) {
        if (!cancelled) {
          setRawEvents([])
          setError(e.message || 'Error loading events')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    fetchEvents()
    return () => { cancelled = true }
  }, [API_BASE, selectedSport, eventType, location])

  // Normalize events to shape the UI expects while preserving existing markup
  const events = useMemo(() => {
    return rawEvents.map(e => {
      const id = e._id || e.id
      return {
        id,
        title: e.title || 'Untitled Event',
        description: e.description || 'No description provided.',
        sport: (e.sport || 'other').toLowerCase(),
        type: (e.category || 'social').toLowerCase(),
        date: e.date ? new Date(e.date).toISOString() : new Date().toISOString(),
        time: '',
        location: e.location || 'TBD',
        distance: '—',
        participants: Array.isArray(e.participants) ? e.participants.length : (e.participants || 0),
        maxParticipants: e.maxParticipants || 0,
        price: 0,
        difficulty: 'All Levels',
        organizer: {
          name: (e.createdBy && (e.createdBy.userName || e.createdBy.name)) || 'Organizer',
          avatar: '/placeholder.svg?height=40&width=40'
        },
        image: '/placeholder.svg?height=200&width=300',
        tags: [e.category || 'General', e.sport || 'Sport'].filter(Boolean)
      }
    })
  }, [rawEvents])

  const filteredEvents = useMemo(() => {
    return events.filter(event => {
      const q = searchQuery.toLowerCase()
      const matchesSearch = !q || event.title.toLowerCase().includes(q) || (event.description && event.description.toLowerCase().includes(q))
      const matchesSport = selectedSport === 'all' || event.sport === selectedSport
      const matchesType = eventType === 'all' || event.type === eventType
      const matchesLocation = location === 'all' || event.location.toLowerCase().includes(location.toLowerCase())
      return matchesSearch && matchesSport && matchesType && matchesLocation
    })
  }, [events, searchQuery, selectedSport, eventType, location])

  const toggleFavorite = (id: string) => {
    setFavorites(prev => prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id])
  }

  const toggleRegistration = async (id: string) => {
    if (registered.includes(id)) {
      setRegistered(prev => prev.filter(r => r !== id))
      return
    }
    try {
      const token = getAuthToken()
      const res = await fetch(`${API_BASE}/events/${id}/join`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        }
      })
      if (res.ok) {
        setRegistered(prev => [...prev, id])
      }
    } catch {
      // silent fail for now
    }
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "Beginner":
        return "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300"
      case "Intermediate":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300"
      case "Advanced":
        return "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300"
      default:
        return "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300"
    }
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case "competition":
        return "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300"
      case "training":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300"
      case "social":
        return "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300"
      case "workshop":
        return "bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-300"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-300"
    }
  }

  return (
    <div className="space-y-6">
      {/* Header / Counters */}
      <div className="flex justify-between items-center">
        <p className="text-muted-foreground">
          {loading
            ? "Loading events..."
            : error
              ? "Failed to load events"
              : `Showing ${filteredEvents.length} events`}
        </p>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Heart className="w-4 h-4 mr-2" /> Favorites ({favorites.length})
          </Button>
          <Button variant="outline" size="sm">
            <Calendar className="w-4 h-4 mr-2" /> My Events ({registered.length})
          </Button>
        </div>
      </div>

      {/* Events Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredEvents.map(event => {
          return (
            <Card key={event.id} className="group hover:shadow-lg transition-all duration-300">
              <CardHeader className="pb-4">
                <div className="relative">
                  <img
                    src={event.image || "/placeholder.svg"}
                    alt={event.title}
                    className="w-full h-48 object-cover rounded-lg mb-4"
                  />
                  <div className="absolute top-2 left-2 flex gap-2">
                    <Badge className={getTypeColor(event.type)}>{event.type}</Badge>
                    {event.price === 0 && (
                      <Badge className="bg-green-500 hover:bg-green-600">Free</Badge>
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="absolute top-2 right-2 bg-white/80 hover:bg-white"
                    onClick={() => toggleFavorite(event.id)}
                    aria-label="Toggle favorite"
                  >
                    <Heart
                      className={`w-4 h-4 ${favorites.includes(event.id) ? "fill-red-500 text-red-500" : ""}`}
                    />
                  </Button>
                </div>
                <div className="space-y-3">
                  <div>
                    <CardTitle className="text-lg line-clamp-2">{event.title}</CardTitle>
                    <CardDescription className="line-clamp-2">
                      {event.description}
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {new Date(event.date).toLocaleDateString()}
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {event.time || "--"}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <MapPin className="w-4 h-4" />
                    <span>{event.location}</span>
                    {event.distance !== "Virtual" && <span>• {event.distance}</span>}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Avatar className="w-8 h-8">
                        <AvatarImage src={event.organizer.avatar || "/placeholder.svg"} />
                        <AvatarFallback>
                          {event.organizer.name.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-sm font-medium">{event.organizer.name}</span>
                    </div>
                    <Badge className={getDifficultyColor(event.difficulty)}>
                      {event.difficulty}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-1">
                      <Users className="w-4 h-4" />
                      <span>
                        {event.participants}/{event.maxParticipants} participants
                      </span>
                    </div>
                    <span className="font-bold text-lg">
                      {event.price === 0 ? "Free" : `$${event.price}`}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {event.tags.slice(0, 3).map((tag: string, index: number) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      className="flex-1"
                      onClick={() => toggleRegistration(event.id)}
                      variant={registered.includes(event.id) ? "secondary" : "default"}
                    >
                      {registered.includes(event.id) ? "Registered" : "Register"}
                    </Button>
                    <Button variant="outline" size="icon" aria-label="Share event">
                      <Share2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
