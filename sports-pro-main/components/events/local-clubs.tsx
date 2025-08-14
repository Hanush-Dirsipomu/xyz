"use client"

import { useState, useEffect } from "react"
import { getAuthToken } from "@/lib/api"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { MapPin, Users, Calendar, Star, Phone, Mail, Globe } from "lucide-react"

interface LocalClubsProps {
  selectedSport: string
  location: string
}

export function LocalClubs({ selectedSport, location }: LocalClubsProps) {
  const [joinedClubs, setJoinedClubs] = useState<string[]>([])
  const [clubs, setClubs] = useState<any[]>([])
  const [loading, setLoading] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)
  const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api'

  useEffect(() => {
    let cancelled = false
    async function fetchClubs() {
      setLoading(true); setError(null)
      try {
        const params = new URLSearchParams()
        if (selectedSport && selectedSport !== 'all') params.append('sport', selectedSport)
        const res = await fetch(`${API_BASE}/clubs?${params.toString()}`)
        if (!res.ok) throw new Error('Failed to load clubs')
        const data = await res.json()
        if (!cancelled) setClubs(data.clubs || [])
      } catch (e: any) {
        if (!cancelled) setError(e.message || 'Error loading clubs')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    fetchClubs()
    return () => { cancelled = true }
  }, [selectedSport])

  const toggleJoin = async (clubId: string) => {
    if (joinedClubs.includes(clubId)) {
      // (Optional: implement leave endpoint later)
      setJoinedClubs(prev => prev.filter(id => id !== clubId))
      return
    }
    try {
      const token = getAuthToken()
      await fetch(`${API_BASE}/clubs/${clubId}/join`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        }
      })
      setJoinedClubs(prev => [...prev, clubId])
    } catch {
      // silently ignore for now
    }
  }

  const filteredClubs = clubs.filter((club) => {
    const matchesSport = selectedSport === 'all' || club.sport?.toLowerCase() === selectedSport.toLowerCase()
    const rawDistance = parseFloat((club.distance || '').replace(/[^0-9.]/g, ''))
    const matchesLocation = location === 'all' || (!isNaN(rawDistance) && rawDistance <= 10)
    return matchesSport && matchesLocation
  })

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <p className="text-muted-foreground">
          {loading ? 'Loading clubs...' : error ? 'Failed to load clubs' : `Found ${filteredClubs.length} local clubs`}
        </p>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Users className="w-4 h-4 mr-2" />
            My Clubs ({joinedClubs.length})
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
  {filteredClubs.map((club) => (
          <Card key={club.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <img
    src={club.image || "/placeholder.svg"}
    alt={club.name}
                className="w-full h-48 object-cover rounded-lg mb-4"
              />
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <div>
        <CardTitle className="text-xl">{club.name}</CardTitle>
        <CardDescription className="line-clamp-2">{club.description}</CardDescription>
                  </div>
                  <div className="flex items-center gap-1">
        <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
        <span className="font-medium">{club.rating?.toFixed(1) || '0.0'}</span>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    <span>{club.location}</span>
                  </div>
                  {club.distance && <span>• {club.distance}</span>}
                </div>

                <div className="flex items-center gap-4 text-sm">
                  <div className="flex items-center gap-1">
                    <Users className="w-4 h-4" />
                    <span>{Array.isArray(club.members) ? club.members.length : club.members || 0} members</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    <span>{Array.isArray(club.meetingDays) ? club.meetingDays.join(', ') : ''} {club.meetingTime && `at ${club.meetingTime}`}</span>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-1">
                {Array.isArray(club.tags) && club.tags.map((tag: string, index: number) => (
                  <Badge key={index} variant="outline" className="text-xs">{tag}</Badge>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium">Membership:</span>
                  <p className="text-muted-foreground">{club.fees || '—'}</p>
                </div>
                <div>
                  <span className="font-medium">Established:</span>
                  <p className="text-muted-foreground">{club.established || '—'}</p>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="font-medium">Contact Information:</h4>
                <div className="grid grid-cols-1 gap-2 text-sm">
                  {club.contact?.phone && (
                    <div className="flex items-center gap-2"><Phone className="w-4 h-4" /><span>{club.contact.phone}</span></div>
                  )}
                  {club.contact?.email && (
                    <div className="flex items-center gap-2"><Mail className="w-4 h-4" /><span>{club.contact.email}</span></div>
                  )}
                  {club.contact?.website && (
                    <div className="flex items-center gap-2"><Globe className="w-4 h-4" /><span className="text-blue-600 hover:underline cursor-pointer">{club.contact.website}</span></div>
                  )}
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  className="flex-1"
                  onClick={() => toggleJoin(club.id)}
                  variant={joinedClubs.includes(club.id) ? "secondary" : "default"}
                >
                  {joinedClubs.includes(club._id || club.id) ? "Joined" : "Join Club"}
                </Button>
                <Button variant="outline">Contact</Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
