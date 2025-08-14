"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Users, MapPin, Calendar, Plus, Loader2 } from "lucide-react"
import { getAuthToken } from "@/lib/api"
import { AddGroupModal } from "./add-group-modal"

interface GroupsGridProps {
  searchQuery: string
  selectedSport: string
  location: string
}

export function GroupsGrid({ searchQuery, selectedSport, location }: GroupsGridProps) {
  const [groups, setGroups] = useState<any[]>([])
  const [joinedGroups, setJoinedGroups] = useState<string[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api'

  useEffect(() => {
    fetchGroups()
  }, [selectedSport])

  const fetchGroups = async () => {
    setLoading(true)
    setError(null)
    try {
      const params = new URLSearchParams()
      if (selectedSport && selectedSport !== 'all') params.append('sport', selectedSport)
      if (searchQuery) params.append('search', searchQuery)
      
      const res = await fetch(`${API_BASE}/groups?${params.toString()}`)
      if (!res.ok) throw new Error('Failed to load groups')
      const data = await res.json()
      setGroups(data.groups || [])
    } catch (e: any) {
      setError(e.message || 'Error loading groups')
    } finally {
      setLoading(false)
    }
  }

  const toggleJoinGroup = async (groupId: string) => {
    try {
      const token = getAuthToken()
      if (!token) {
        // Handle not logged in
        return
      }

      const isJoined = joinedGroups.includes(groupId)
      const endpoint = isJoined ? 'leave' : 'join'
      
      const res = await fetch(`${API_BASE}/groups/${groupId}/${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      })

      if (res.ok) {
        if (isJoined) {
          setJoinedGroups(prev => prev.filter(id => id !== groupId))
        } else {
          setJoinedGroups(prev => [...prev, groupId])
        }
        // Refresh groups to update member counts
        fetchGroups()
      }
    } catch (error) {
      console.error('Error toggling group membership:', error)
    }
  }

  const getLevelColor = (level: string) => {
    switch (level) {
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

  const filteredGroups = groups.filter((group) => {
    const matchesSport = selectedSport === 'all' || group.sport?.toLowerCase() === selectedSport.toLowerCase()
    const matchesSearch = !searchQuery || 
      group.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      group.description.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesSport && matchesSearch
  })

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-500">{error}</p>
        <Button onClick={fetchGroups} className="mt-4">Retry</Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header with Add Group button */}
      <div className="flex justify-between items-center">
        <p className="text-muted-foreground">
          {filteredGroups.length === 0 
            ? "No groups found" 
            : `Found ${filteredGroups.length} groups`}
        </p>
        <AddGroupModal onGroupCreated={fetchGroups} />
      </div>

      {/* Groups Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredGroups.map((group) => {
          const isJoined = joinedGroups.includes(group._id || group.id)
          const memberCount = Array.isArray(group.members) ? group.members.length : 0
          
          return (
            <Card key={group._id || group.id} className="hover:shadow-lg transition-all duration-300">
              <CardHeader>
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{group.name}</CardTitle>
                      <CardDescription className="line-clamp-2">{group.description}</CardDescription>
                    </div>
                    <Badge className={getLevelColor(group.level)}>{group.level}</Badge>
                  </div>

                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      <span>{group.location || 'Location TBD'}</span>
                    </div>
                    {group.distance && <span>• {group.distance}</span>}
                  </div>

                  <div className="flex items-center gap-4 text-sm">
                    <div className="flex items-center gap-1">
                      <Users className="w-4 h-4" />
                      <span>{memberCount} members</span>
                    </div>
                    {group.meetingDays && group.meetingDays.length > 0 && (
                      <div className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        <span>{group.meetingDays.slice(0, 2).join(', ')}</span>
                        {group.meetingDays.length > 2 && <span>...</span>}
                      </div>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap gap-1">
                  {Array.isArray(group.tags) && group.tags.map((tag: string, index: number) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium">Sport:</span>
                    <p className="text-muted-foreground capitalize">{group.sport}</p>
                  </div>
                  <div>
                    <span className="font-medium">Fees:</span>
                    <p className="text-muted-foreground">{group.fees || '—'}</p>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button
                    className="flex-1"
                    onClick={() => toggleJoinGroup(group._id || group.id)}
                    variant={isJoined ? "secondary" : "default"}
                  >
                    {isJoined ? "Leave Group" : "Join Group"}
                  </Button>
                  <Button variant="outline" size="sm">
                    View Details
                  </Button>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {filteredGroups.length === 0 && !loading && (
        <div className="text-center py-12">
          <Users className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No groups found</h3>
          <p className="text-muted-foreground mb-4">
            Try adjusting your filters or create the first group for this sport!
          </p>
          <AddGroupModal onGroupCreated={fetchGroups} />
        </div>
      )}
    </div>
  )
}
