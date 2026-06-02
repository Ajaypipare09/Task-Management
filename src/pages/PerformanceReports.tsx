import React, { useState, useEffect } from 'react';
import { Download, TrendingUp, TrendingDown, Minus, Calendar, Filter, BarChart3, PieChart, Activity, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import { PerformanceMetrics, User, Task } from '../types';
import { api } from '../lib/api';

interface OfficerPerformance extends PerformanceMetrics {
  user: User;
}

export default function PerformanceReports() {
  const [metrics, setMetrics] = useState<OfficerPerformance[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState('30'); // days
  const [selectedDepartment, setSelectedDepartment] = useState('all');
  const [viewMode, setViewMode] = useState<'summary' | 'detailed' | 'charts'>('summary');

  useEffect(() => {
    loadPerformanceData();
  }, [dateRange, selectedDepartment]);

  const loadPerformanceData = async () => {
    try {
      setLoading(true);
      const [usersRes, tasksRes] = await Promise.all([
        api.get('/users'),
        api.get('/tasks')
      ]);

      const users: User[] = usersRes.data.filter((u: User) => u.role === 'officer');
      const tasks: Task[] = tasksRes.data;

      const performanceMetrics = users.map(user => {
        const userTasks = tasks.filter(task => 
          task.assigneeId === user.id && 
          isWithinDateRange(task.createdAt, parseInt(dateRange))
        );

        const completedTasks = userTasks.filter(task => task.status === 'Completed');
        const overdueTasks = userTasks.filter(task => 
          new Date(task.deadline) < new Date() && task.status !== 'Completed'
        );

        const totalTAT = completedTasks.reduce((sum, task) => {
          if (task.completedAt) {
            const created = new Date(task.createdAt);
            const completed = new Date(task.completedAt);
            return sum + (completed.getTime() - created.getTime());
          }
          return sum;
        }, 0);

        const avgTAT = completedTasks.length > 0 ? totalTAT / completedTasks.length : 0;
        const avgTATHours = Math.round(avgTAT / (1000 * 60 * 60));

        const onTimeTasks = completedTasks.filter(task => 
          task.completedAt && new Date(task.completedAt) <= new Date(task.deadline)
        ).length;

        const deadlineAdherence = completedTasks.length > 0 
          ? Math.round((onTimeTasks / completedTasks.length) * 100) 
          : 0;

        const completionRate = userTasks.length > 0 
          ? Math.round((completedTasks.length / userTasks.length) * 100) 
          : 0;

        // Calculate performance score (0-100)
        let score = 0;
        score += completionRate * 0.4; // 40% weight
        score += deadlineAdherence * 0.3; // 30% weight
        score += Math.max(0, 100 - avgTATHours) * 0.2; // 20% weight (lower TAT is better)
        score += overdueTasks.length === 0 ? 100 : Math.max(0, 100 - (overdueTasks.length * 10)) * 0.1; // 10% weight

        // Determine trend (simplified - would need historical data for real trend)
        const trend = Math.random() > 0.5 ? 'up' : Math.random() > 0.5 ? 'down' : 'stable';

        return {
          officerId: user.id,
          officerName: user.name,
          totalTasks: userTasks.length,
          completedTasks: completedTasks.length,
          completionRate,
          avgTAT: avgTATHours,
          overdueTasks: overdueTasks.length,
          reworkCount: 0, // Would need rework tracking
          score: Math.round(score),
          trend,
          user
        };
      });

      setMetrics(performanceMetrics);
    } catch (error) {
      console.error('Error loading performance data:', error);
    } finally {
      setLoading(false);
    }
  };

  const isWithinDateRange = (dateString: string, days: number) => {
    const date = new Date(dateString);
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
    return date >= cutoffDate;
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600 bg-green-50';
    if (score >= 60) return 'text-yellow-600 bg-yellow-50';
    return 'text-red-600 bg-red-50';
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return <TrendingUp className="w-4 h-4 text-green-500" />;
      case 'down': return <TrendingDown className="w-4 h-4 text-red-500" />;
      default: return <Minus className="w-4 h-4 text-gray-500" />;
    }
  };

  const exportToPDF = () => {
    // Implementation for PDF export
    console.log('Exporting to PDF...');
  };

  const exportToExcel = () => {
    // Implementation for Excel export
    console.log('Exporting to Excel...');
  };

  const getDepartmentStats = () => {
    const deptStats: { [key: string]: { total: number; completed: number; avgScore: number } } = {};
    
    metrics.forEach(metric => {
      const dept = metric.user.department || 'Unknown';
      if (!deptStats[dept]) {
        deptStats[dept] = { total: 0, completed: 0, avgScore: 0 };
      }
      deptStats[dept].total += metric.totalTasks;
      deptStats[dept].completed += metric.completedTasks;
    });

    Object.keys(deptStats).forEach(dept => {
      const deptMetrics = metrics.filter(m => (m.user.department || 'Unknown') === dept);
      deptStats[dept].avgScore = Math.round(
        deptMetrics.reduce((sum, m) => sum + m.score, 0) / deptMetrics.length
      );
    });

    return deptStats;
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  const departmentStats = getDepartmentStats();

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Performance Reports</h1>
          <p className="text-gray-600 mt-1">Officer performance analysis and metrics</p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={exportToPDF}
            className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
          >
            <Download className="w-4 h-4" />
            Export PDF
          </button>
          <button
            onClick={exportToExcel}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
          >
            <Download className="w-4 h-4" />
            Export Excel
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-4 mb-6">
        <div className="flex flex-wrap gap-4 items-center">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-gray-500" />
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="7">Last 7 days</option>
              <option value="30">Last 30 days</option>
              <option value="90">Last 90 days</option>
              <option value="365">Last year</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-500" />
            <select
              value={selectedDepartment}
              onChange={(e) => setSelectedDepartment(e.target.value)}
              className="border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Departments</option>
              <option value="Works">Works Department</option>
              <option value="Health">Health Department</option>
            </select>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setViewMode('summary')}
              className={`px-4 py-2 rounded ${viewMode === 'summary' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}
            >
              Summary
            </button>
            <button
              onClick={() => setViewMode('detailed')}
              className={`px-4 py-2 rounded ${viewMode === 'detailed' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}
            >
              Detailed
            </button>
            <button
              onClick={() => setViewMode('charts')}
              className={`px-4 py-2 rounded ${viewMode === 'charts' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}
            >
              Charts
            </button>
          </div>
        </div>
      </div>

      {/* Summary View */}
      {viewMode === 'summary' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Officers</p>
                <p className="text-2xl font-bold text-gray-900">{metrics.length}</p>
              </div>
              <Activity className="w-8 h-8 text-blue-500" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Avg Completion Rate</p>
                <p className="text-2xl font-bold text-gray-900">
                  {Math.round(metrics.reduce((sum, m) => sum + m.completionRate, 0) / metrics.length)}%
                </p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-500" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Avg TAT (hours)</p>
                <p className="text-2xl font-bold text-gray-900">
                  {Math.round(metrics.reduce((sum, m) => sum + m.avgTAT, 0) / metrics.length)}
                </p>
              </div>
              <Clock className="w-8 h-8 text-yellow-500" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Overdue Tasks</p>
                <p className="text-2xl font-bold text-gray-900">
                  {metrics.reduce((sum, m) => sum + m.overdueTasks, 0)}
                </p>
              </div>
              <AlertCircle className="w-8 h-8 text-red-500" />
            </div>
          </div>
        </div>
      )}

      {/* Detailed View */}
      {viewMode === 'detailed' && (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Officer
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Department
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total Tasks
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Completed
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Completion Rate
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Avg TAT (hrs)
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Deadline Adherence
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Performance Score
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Trend
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {metrics.map((metric) => (
                <tr key={metric.officerId}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{metric.officerName}</div>
                      <div className="text-sm text-gray-500">{metric.user.designation}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {metric.user.department}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {metric.totalTasks}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {metric.completedTasks}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                        <div
                          className="bg-blue-600 h-2 rounded-full"
                          style={{ width: `${metric.completionRate}%` }}
                        ></div>
                      </div>
                      <span className="text-sm text-gray-900">{metric.completionRate}%</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {metric.avgTAT}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {Math.round((metric.completedTasks / (metric.completedTasks + metric.overdueTasks)) * 100) || 0}%
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getScoreColor(metric.score)}`}>
                      {metric.score}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      {getTrendIcon(metric.trend)}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Charts View */}
      {viewMode === 'charts' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Department Performance Chart */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Department Performance
            </h3>
            <div className="space-y-3">
              {Object.entries(departmentStats).map(([dept, stats]) => (
                <div key={dept}>
                  <div className="flex justify-between text-sm mb-1">
                    <span>{dept}</span>
                    <span>{stats.avgScore}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full"
                      style={{ width: `${stats.avgScore}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Performance Distribution */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <PieChart className="w-5 h-5" />
              Performance Distribution
            </h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-green-50 rounded">
                <span className="text-green-800 font-medium">Excellent (80-100)</span>
                <span className="text-green-800 font-bold">
                  {metrics.filter(m => m.score >= 80).length}
                </span>
              </div>
              <div className="flex items-center justify-between p-3 bg-yellow-50 rounded">
                <span className="text-yellow-800 font-medium">Good (60-79)</span>
                <span className="text-yellow-800 font-bold">
                  {metrics.filter(m => m.score >= 60 && m.score < 80).length}
                </span>
              </div>
              <div className="flex items-center justify-between p-3 bg-red-50 rounded">
                <span className="text-red-800 font-medium">Needs Improvement (&lt;60)</span>
                <span className="text-red-800 font-bold">
                  {metrics.filter(m => m.score < 60).length}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
