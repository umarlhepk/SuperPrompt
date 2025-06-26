import { useState } from "react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { BarChart3, Crown, TrendingUp, Zap, Calendar, ArrowUpRight, Sparkles, Clock, Target } from "lucide-react"

export default function Component() {
  const [currentUsage] = useState(150)
  const [dailyLimit] = useState(200)
  const [plan] = useState("Pro")

  const usagePercentage = (currentUsage / dailyLimit) * 100

  const weeklyData = [
    { day: "Mon", usage: 45 },
    { day: "Tue", usage: 32 },
    { day: "Wed", usage: 67 },
    { day: "Thu", usage: 89 },
    { day: "Fri", usage: 150 },
    { day: "Sat", usage: 23 },
    { day: "Sun", usage: 12 },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-white p-6">
      <div className="mx-auto max-w-4xl space-y-8">
        {/* Header Section */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-900">Dashboard</h1>
            <p className="text-slate-600 mt-1">Welcome back, manage your AI prompts efficiently</p>
          </div>
          <div className="flex items-center gap-3">
            <Badge variant="secondary" className="bg-emerald-50 text-emerald-700 border-emerald-200">
              <Sparkles className="w-3 h-3 mr-1" />
              {plan} Plan
            </Badge>
          </div>
        </div>

        {/* User Profile Card */}
        <Card className="border-0 shadow-sm bg-white/70 backdrop-blur-sm">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <Avatar className="h-16 w-16 ring-2 ring-slate-100">
                <AvatarImage src="/placeholder-user.jpg" alt="User" />
                <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white text-lg font-medium">
                  JD
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <h2 className="text-xl font-semibold text-slate-900">John Doe</h2>
                <p className="text-slate-600">john.doe@example.com</p>
                <div className="flex items-center gap-2 mt-2">
                  <Crown className="w-4 h-4 text-amber-500" />
                  <span className="text-sm font-medium text-slate-700">Pro Member since March 2024</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Usage Overview */}
        <div className="grid gap-6 md:grid-cols-2">
          {/* Current Usage */}
          <Card className="border-0 shadow-sm bg-white/70 backdrop-blur-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg font-semibold text-slate-900">Today's Usage</CardTitle>
                <div className="flex items-center gap-1 text-sm text-slate-600">
                  <Clock className="w-4 h-4" />
                  Real-time
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-end justify-between">
                <div>
                  <div className="text-3xl font-bold text-slate-900">
                    {currentUsage}
                    <span className="text-lg font-normal text-slate-500">/{dailyLimit}</span>
                  </div>
                  <p className="text-sm text-slate-600">prompts used today</p>
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium text-slate-700">{dailyLimit - currentUsage} remaining</div>
                  <div className="text-xs text-slate-500">Resets at midnight</div>
                </div>
              </div>

              <div className="space-y-2">
                <Progress value={usagePercentage} className="h-2 bg-slate-100" />
                <div className="flex justify-between text-xs text-slate-500">
                  <span>0</span>
                  <span className={usagePercentage > 80 ? "text-amber-600 font-medium" : ""}>
                    {usagePercentage.toFixed(0)}% used
                  </span>
                  <span>{dailyLimit}</span>
                </div>
              </div>

              {usagePercentage > 80 && (
                <div className="flex items-center gap-2 p-3 bg-amber-50 rounded-lg border border-amber-200">
                  <Target className="w-4 h-4 text-amber-600" />
                  <span className="text-sm text-amber-800">You're approaching your daily limit</span>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick Upgrade */}
          <Card className="border-0 shadow-sm bg-gradient-to-br from-blue-50 to-indigo-50">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                <Zap className="w-5 h-5 text-blue-600" />
                Need More Prompts?
              </CardTitle>
              <CardDescription>Get instant access to additional prompts</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-white rounded-lg border border-blue-100">
                  <div>
                    <div className="font-semibold text-slate-900">50 Extra Prompts</div>
                    <div className="text-sm text-slate-600">Valid for 30 days</div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-blue-600">$5</div>
                    <div className="text-xs text-slate-500">One-time</div>
                  </div>
                </div>

                <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition-all duration-200 hover:shadow-md">
                  <ArrowUpRight className="w-4 h-4 mr-2" />
                  Upgrade Now
                </Button>
              </div>

              <div className="text-center">
                <p className="text-xs text-slate-500">Instant activation • Secure payment • Cancel anytime</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Usage Analytics */}
        <Card className="border-0 shadow-sm bg-white/70 backdrop-blur-sm">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                  <BarChart3 className="w-5 h-5" />
                  Usage Analytics
                </CardTitle>
                <CardDescription>Your prompt usage over the past 7 days</CardDescription>
              </div>
              <Badge variant="outline" className="text-emerald-700 border-emerald-200">
                <TrendingUp className="w-3 h-3 mr-1" />
                +12% this week
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Weekly Chart */}
              <div className="grid grid-cols-7 gap-2">
                {weeklyData.map((day, index) => (
                  <div key={day.day} className="text-center space-y-2">
                    <div className="text-xs font-medium text-slate-600">{day.day}</div>
                    <div className="relative h-24 bg-slate-100 rounded-lg overflow-hidden">
                      <div
                        className="absolute bottom-0 w-full bg-gradient-to-t from-blue-500 to-blue-400 rounded-lg transition-all duration-500"
                        style={{ height: `${(day.usage / 200) * 100}%` }}
                      />
                    </div>
                    <div className="text-xs font-semibold text-slate-700">{day.usage}</div>
                  </div>
                ))}
              </div>

              <Separator className="my-4" />

              {/* Stats Summary */}
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-3 bg-slate-50 rounded-lg">
                  <div className="text-2xl font-bold text-slate-900">418</div>
                  <div className="text-sm text-slate-600">Total this week</div>
                </div>
                <div className="text-center p-3 bg-slate-50 rounded-lg">
                  <div className="text-2xl font-bold text-slate-900">59.7</div>
                  <div className="text-sm text-slate-600">Daily average</div>
                </div>
                <div className="text-center p-3 bg-slate-50 rounded-lg">
                  <div className="text-2xl font-bold text-slate-900">89</div>
                  <div className="text-sm text-slate-600">Peak day</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="border-0 shadow-sm bg-white/70 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-slate-900 flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              Recent Activity
            </CardTitle>
            <CardDescription>Your latest prompt usage sessions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[
                { time: "2 minutes ago", prompts: 5, type: "Content Generation" },
                { time: "1 hour ago", prompts: 12, type: "Code Review" },
                { time: "3 hours ago", prompts: 8, type: "Email Writing" },
                { time: "Yesterday", prompts: 23, type: "Research Tasks" },
              ].map((activity, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors duration-200"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <div>
                      <div className="font-medium text-slate-900">{activity.type}</div>
                      <div className="text-sm text-slate-600">{activity.time}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold text-slate-900">{activity.prompts}</div>
                    <div className="text-xs text-slate-500">prompts</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
