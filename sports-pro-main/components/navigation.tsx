"use client"

import type React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import {
  Menu,
  X,
  Trophy,
  BookOpen,
  Apple,
  Heart,
  ShoppingBag,
  Calendar,
  Users,
  Sun,
  Moon,
  Bell,
  Search,
  User,
  ShoppingCart,
} from "lucide-react"
import { useTheme } from "next-themes"
import { useCart } from "@/contexts/CartContext"
import { useAuth } from "@/contexts/AuthContext"
import { toast } from 'react-toastify'

export function Navigation() {
  const [isOpen, setIsOpen] = useState(false)
  const [showSearch, setShowSearch] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [notifications, setNotifications] = useState(3)
  const { theme, setTheme } = useTheme()
  const { cart } = useCart()
  const { user } = useAuth()
  const pathname = usePathname()

  const navItems = [
    { icon: BookOpen, label: "Learn", href: "/learn" },
    { icon: Apple, label: "Nutrition", href: "/nutrition" },
    { icon: Heart, label: "Health", href: "/health" },
    { icon: ShoppingBag, label: "Gear", href: "/equipment" },
    { icon: Calendar, label: "Events", href: "/events" },
    { icon: Users, label: "Community", href: "/community" },
  ]

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      console.log("Searching for:", searchQuery)
      // In real app, this would trigger search functionality
      toast.info(`Searching for: ${searchQuery}`)
      setSearchQuery("")
      setShowSearch(false)
    }
  }

  const handleNotifications = () => {
    console.log("Opening notifications")
    toast.success(`You have ${notifications} new notifications`)
    setNotifications(0)
  }

  const handleSignIn = () => {
    console.log("Sign in clicked")
    toast.info("Sign in functionality - would open login modal")
  }

  const handleSignUp = () => {
    console.log("Sign up clicked")
    toast.info("Sign up functionality - would open registration modal")
  }

  return (
    <div className="fixed top-0 left-0 right-0 z-50 p-4">
      <nav className="max-w-7xl mx-auto glass-effect border rounded-2xl shadow-lg backdrop-blur-md bg-background/80">
        <div className="px-6">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2 cursor-pointer group">
              <div className="w-8 h-8 bg-gradient-to-br from-primary to-accent rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
                <Trophy className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent group-hover:from-accent group-hover:to-primary transition-all duration-200">
                SportsPro
              </span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-1">
              {navItems.map((item) => (
                <Link key={item.label} href={item.href}>
                  <Button
                    variant={pathname === item.href ? "default" : "ghost"}
                    size="sm"
                    className="gap-2 hover:bg-primary/10 hover:text-primary hover:scale-105 transition-all duration-200 rounded-xl"
                  >
                    <item.icon className="w-4 h-4" />
                    {item.label}
                  </Button>
                </Link>
              ))}
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-2">
              {/* Search */}
              {showSearch ? (
                <form onSubmit={handleSearch} className="flex items-center gap-2">
                  <Input
                    type="text"
                    placeholder="Search..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-48 rounded-xl"
                    autoFocus
                  />
                  <Button type="submit" variant="ghost" size="sm" className="rounded-xl hover:scale-105 transition-transform duration-200">
                    <Search className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="sm" className="rounded-xl hover:scale-105 transition-transform duration-200" onClick={() => setShowSearch(false)}>
                    <X className="w-4 h-4" />
                  </Button>
                </form>
              ) : (
                <Button variant="ghost" size="sm" className="hidden sm:flex rounded-xl hover:scale-105 transition-transform duration-200" onClick={() => setShowSearch(true)}>
                  <Search className="w-4 h-4" />
                </Button>
              )}

              <Button variant="ghost" size="sm" className="relative rounded-xl hover:scale-105 transition-transform duration-200" onClick={handleNotifications}>
                <Bell className="w-4 h-4" />
                {notifications > 0 && <Badge className="absolute -top-1 -right-1 w-2 h-2 p-0 bg-red-500" />}
              </Button>

              {user && (
                <Link href="/cart">
                  <Button variant="ghost" size="sm" className="relative rounded-xl hover:scale-105 transition-transform duration-200">
                    <ShoppingCart className="w-4 h-4" />
                    {cart.totalItems > 0 && (
                      <Badge className="absolute -top-1 -right-1 w-5 h-5 p-0 bg-primary text-primary-foreground text-xs flex items-center justify-center">
                        {cart.totalItems}
                      </Badge>
                    )}
                  </Button>
                </Link>
              )}

              <Button variant="ghost" size="sm" className="rounded-xl hover:scale-105 transition-transform duration-200" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
                {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </Button>

              <Link href="/profile">
                <Button variant="ghost" size="sm" className="hidden sm:flex rounded-xl hover:scale-105 transition-transform duration-200">
                  <User className="w-4 h-4" />
                </Button>
              </Link>

              {/* Mobile Menu Button */}
              <Button variant="ghost" size="sm" className="md:hidden rounded-xl hover:scale-105 transition-transform duration-200" onClick={() => setIsOpen(!isOpen)}>
                {isOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </Button>
            </div>
          </div>

          {/* Mobile Navigation */}
          {isOpen && (
            <div className="md:hidden py-4 border-t border-muted/20">
              <div className="grid grid-cols-2 gap-2">
                {navItems.map((item) => (
                  <Link key={item.label} href={item.href}>
                    <Button 
                      variant={pathname === item.href ? "default" : "ghost"} 
                      className="justify-start gap-2 h-12 w-full rounded-xl hover:scale-105 transition-transform duration-200" 
                      onClick={() => setIsOpen(false)}
                    >
                      <item.icon className="w-4 h-4" />
                      {item.label}
                    </Button>
                  </Link>
                ))}
              </div>
              <div className="flex gap-2 mt-4 pt-4 border-t border-muted/20">
                <Link href="/login" className="flex-1">
                  <Button className="w-full rounded-xl hover:scale-105 transition-transform duration-200" onClick={handleSignIn}>
                    Sign In
                  </Button>
                </Link>
                <Link href="/signup" className="flex-1">
                  <Button variant="outline" className="w-full bg-transparent rounded-xl hover:scale-105 transition-transform duration-200" onClick={handleSignUp}>
                    Sign Up
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </div>
      </nav>
    </div>
  )
}
