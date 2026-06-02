import React, { useState, useEffect } from 'react';
import { Activity, Users, Clock, CheckCircle, AlertTriangle, TrendingUp, TrendingDown, BarChart3, Zap, Bell } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuthStore } from '@/lib/store';

interface LiveMetrics {
  totalTasks: number;
  completedToday: number;
  pendingTasks: number;
  overdueTasks: number;
  activeOfficers: number;
  avgResponseTime: number;
  systemUptime: number;
}

export default function RealTimeDashboard() {
  const { user } = useAuthStore();
  const [metrics, setMetrics] = useState<LiveMetrics>({
    totalTasks: 0,
    completedToday: 0,
    pendingTasks: 0,
    overdueTasks: 0,
    activeOfficers: 0,
    avgResponseTime: 0,
    systemUptime: 99.8
  });
  const [liveActivities, setLiveActivities] = useState<any[]>([]);
  const [selectedTimeRange, setSelectedTimeRange] = useState('24h');

  useEffect(() => {
    // Simulate real-time data updates
    const interval = setInterval(() => {
      setMetrics(prev => ({
        ...prev,
        totalTasks: prev.totalTasks + Math.floor(Math.random() * 3),
        completedToday: prev.completedToday + Math.floor(Math.random() * 2),
        pendingTasks: Math.max(0, prev.pendingTasks + Math.floor(Math.random() * 2) - 1),
        overdueTasks: Math.max(0, prev.overdueTasks + Math.floor(Math.random() * 2) - 1),
        activeOfficers: 156 + Math.floor(Math.random() * 10) - 5,
        avgResponseTime: 2.3 + (Math.random() - 0.5),
        systemUptime: 99.8 + (Math.random() - 0.5)
      }));

      // Add live activity
      const activities = [
        { type: 'task_created', message: 'New task assigned to Sanjay Patil', time: 'Just now', priority: 'high' },
        { type: 'task_completed', message: 'Water pipeline repair completed', time: '2 min ago', priority: 'normal' },
        { type: 'escalation', message: 'Critical task escalated to AMC', time: '5 min ago', priority: 'critical' },
        { type: 'user_login', message: 'Officer Ramesh Kumar logged in', time: '8 min ago', priority: 'normal' }
      ];

      setLiveActivities(prev => [...activities.slice(-4), ...activities].slice(-8));
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'task_created': return <CheckCircle className="w-4 h-4 text-blue-500" />;
      case 'task_completed': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'escalation': return <AlertTriangle className="w-4 h-4 text-red-500" />;
      case 'user_login': return <Users className="w-4 h-4 text-purple-500" />;
      default: return <Activity className="w-4 h-4 text-gray-500" />;
    }
  };

  const getActivityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'border-red-200 bg-red-50 text-red-700';
      case 'high': return 'border-orange-200 bg-orange-50 text-orange-700';
      case 'normal': return 'border-blue-200 bg-blue-50 text-blue-700';
      default: return 'border-gray-200 bg-gray-50 text-gray-700';
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Real-Time Operations Dashboard</h1>
          <p className="text-gray-600">Live monitoring of municipal task management</p>
        </div>
        <div className="flex items-center space-x-4">
          <select
            value={selectedTimeRange}
            onChange={(e) => setSelectedTimeRange(e.target.value)}
            className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="1h">Last 1 Hour</option>
            <option value="24h">Last 24 Hours</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
          </select>
          <Button className="bg-blue-600 text-white hover:bg-blue-700">
            <Zap className="w-4 h-4 mr-2" />
            Refresh Data
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Tasks</p>
              <p className="text-2xl font-bold text-gray-900">{metrics.totalTasks.toLocaleString()}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <Activity className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Completed Today</p>
              <p className="text-2xl font-bold text-green-600">{metrics.completedToday}</p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Pending Tasks</p>
              <p className="text-2xl font-bold text-yellow-600">{metrics.pendingTasks}</p>
            </div>
            <div className="p-3 bg-yellow-100 rounded-full">
              <Clock className="w-6 h-6 text-yellow-600" />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Overdue Tasks</p>
              <p className="text-2xl font-bold text-red-600">{metrics.overdueTasks}</p>
            </div>
            <div className="p-3 bg-red-100 rounded-full">
              <AlertTriangle className="w-6 h-6 text-red-600" />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Officers</p>
              <p className="text-2xl font-bold text-purple-600">{metrics.activeOfficers}</p>
            </div>
            <div className="p-3 bg-purple-100 rounded-full">
              <Users className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Avg Response Time</p>
              <p className="text-2xl font-bold text-orange-600">{metrics.avgResponseTime}h</p>
            </div>
            <div className="p-3 bg-orange-100 rounded-full">
              <TrendingUp className="w-6 h-6 text-orange-600" />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">System Uptime</p>
              <p className="text-2xl font-bold text-green-600">{metrics.systemUptime}%</p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <BarChart3 className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </Card>
      </div>

      {/* Live Activity Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Live Activity Feed</h3>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm text-gray-600">Live</span>
            </div>
          </div>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {liveActivities.map((activity, index) => (
              <div
                key={index}
                className={`p-4 rounded-lg border-l-4 ${getActivityColor(activity.priority)}`}
              >
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0 mt-1">
                    {getActivityIcon(activity.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-sm font-medium text-gray-900">{activity.message}</p>
                      <span className="text-xs text-gray-500">{activity.time}</span>
                    </div>
                    <Badge className="ml-2">
                      {activity.priority.toUpperCase()}
                    </Badge>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Performance Chart */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Performance Trends</h3>
            <div className="flex items-center space-x-2">
              <TrendingUp className="w-4 h-4 text-green-500" />
              <span className="text-sm text-green-600">+12% vs last period</span>
            </div>
          </div>
          <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
            <div className="text-center text-gray-500">
              <BarChart3 className="w-12 h-12 mx-auto mb-2" />
              <p className="text-sm">Performance Chart</p>
              <p className="text-xs">Real-time analytics visualization</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="mt-6">
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button className="bg-blue-600 text-white hover:bg-blue-700">
              <Activity className="w-4 h-4 mr-2" />
              Create Task
            </Button>
            <Button className="bg-green-600 text-white hover:bg-green-700">
              <Users className="w-4 h-4 mr-2" />
              View Officers
            </Button>
            <Button className="bg-purple-600 text-white hover:bg-purple-700">
              <BarChart3 className="w-4 h-4 mr-2" />
              Generate Report
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
