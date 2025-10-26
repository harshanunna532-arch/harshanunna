"use client"

import { useState, useEffect } from "react"
import { LoginForm } from "@/components/auth/login-form"
import { SignupForm } from "@/components/auth/signup-form"
import { HotelDashboard } from "@/components/dashboard/hotel-dashboard"
import { CustomerBooking } from "@/components/booking/customer-booking"
import { PaymentReceipt } from "@/components/receipts/payment-receipt"
import { getCurrentUser, type User } from "@/lib/auth"
import { Button } from "@/components/ui/button"
import { Hotel } from "lucide-react"

export default function HomePage() {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [authMode, setAuthMode] = useState<"login" | "signup">("login")
  const [customerView, setCustomerView] = useState<"dashboard" | "booking" | "receipt">("dashboard")
  const [bookingData, setBookingData] = useState(null)

  useEffect(() => {
    const currentUser = getCurrentUser()
    setUser(currentUser)
    setIsLoading(false)
  }, [])

  const handleLogin = (loggedInUser: User) => {
    setUser(loggedInUser)
    setCustomerView("dashboard")
  }

  const handleSignup = (newUser: User) => {
    setUser(newUser)
    setAuthMode("login")
    setCustomerView("dashboard")
  }

  const handleLogout = () => {
    setUser(null)
    setAuthMode("login")
    setCustomerView("dashboard")
    setBookingData(null)
    localStorage.removeItem("hotel_user")
  }

  const handleBookingComplete = (booking: any) => {
    setBookingData(booking)
    setCustomerView("receipt")
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!user) {
    if (authMode === "signup") {
      return <SignupForm onSignup={handleSignup} onBackToLogin={() => setAuthMode("login")} />
    }
    return <LoginForm onLogin={handleLogin} onShowSignup={() => setAuthMode("signup")} />
  }

  if (user.role === "customer") {
    if (customerView === "booking") {
      return (
        <CustomerBooking
          user={user}
          onBookingComplete={handleBookingComplete}
          onBackToDashboard={() => setCustomerView("dashboard")}
        />
      )
    }

    if (customerView === "receipt" && bookingData) {
      return (
        <PaymentReceipt
          bookingData={bookingData}
          onNewBooking={() => setCustomerView("booking")}
          onBackToDashboard={() => setCustomerView("dashboard")}
        />
      )
    }

    // Customer dashboard
    return (
      <div className="min-h-screen bg-secondary/30">
        <div className="container mx-auto p-6">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-3xl font-bold">Welcome, {user.name}!</h1>
              <p className="text-muted-foreground">Ready to book your perfect stay?</p>
            </div>
            <Button onClick={handleLogout} variant="outline">
              Sign Out
            </Button>
          </div>

          <div className="text-center space-y-6">
            <div className="max-w-md mx-auto">
              <Hotel className="h-24 w-24 text-primary mx-auto mb-4" />
              <h2 className="text-2xl font-bold mb-2">Book Your Stay at Sathyabama Residency</h2>
              <p className="text-muted-foreground mb-6">
                Experience luxury and comfort at Sathyabama Residency. Choose from our range of premium rooms and enjoy
                world-class amenities in the heart of Chennai.
              </p>
              <Button onClick={() => setCustomerView("booking")} size="lg" className="w-full">
                Start Booking
              </Button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return <HotelDashboard user={user} onLogout={handleLogout} />
}
