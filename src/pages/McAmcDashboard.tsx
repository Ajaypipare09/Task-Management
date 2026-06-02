import React, { useState, useEffect } from 'react';
import { BarChart3, PieChart, TrendingUp, Users, CheckCircle, Clock, AlertTriangle, Filter, Calendar, Eye, Download, Activity } from 'lucide-react';
import { Task, User, Department, PerformanceMetrics } from '../types';
import { api } from '../lib/api';

interface DepartmentStats {
  name: string;
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  overdueTasks: number;
  completionRate: number;
  avgTAT: number;
}

interface OfficerWorkload {
  officerId: string;
  officerName: string;
  department: string;
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  workload: 'Low' | 'Medium' | 'High' | 'Overloaded';
}

export default function McAmcDashboard() {
  const [userRole, setUserRole] = useState<'mc' | 'amc'>('mc');
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState('30');
  const [selectedDepartment, setSelectedDepartment] = useState('all');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [departmentStats, setDepartmentStats] = useState<DepartmentStats[]>([]);
  const [officerWorkloads, setOfficerWorkloads] = useState<OfficerWorkload[]>([]);
  const [viewMode, setViewMode] = useState<'overview' | 'departments' | 'officers' | 'analytics'>('overview');

  useEffect(() => {
    loadDashboardData();
  }, [dateRange, selectedDepartment, userRole]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [tasksRes, usersRes, deptsRes] = await Promise.all([
        api.get('/tasks'),
        api.get('/users'),
        api.get('/departments')
      ]);

      const allTasks: Task[] = tasksRes.data;
      const allUsers: User[] = usersRes.data;
      const allDepts: Department[] = deptsRes.data;

      // Filter based on user role and date range
      let filteredTasks = filterTasksByDateRange(allTasks, parseInt(dateRange));
      let filteredUsers = allUsers;
      let filteredDepts = allDepts;

      if (userRole === 'amc') {
        // AMC sees only assigned departments
        filteredDepts = allDepts.filter(dept => 
          ['Works', 'Health'].includes(dept.name) // Example: AMC oversees specific departments
        );
        const deptIds = filteredDepts.map(dept => dept.id);
        filteredUsers = allUsers.filter(user => 
          deptIds.includes(user.departmentId || '')
        );
        filteredTasks = filteredTasks.filter(task => {
          const assignee = allUsers.find(u => u.id === task.assigneeId);
          return assignee && deptIds.includes(assignee.departmentId || '');
        });
      }

      setTasks(filteredTasks);
      setUsers(filteredUsers);
      setDepartments(filteredDepts);

      // Calculate department statistics
      const stats = calculateDepartmentStats(filteredTasks, filteredUsers, filteredDepts);
      setDepartmentStats(stats);

      // Calculate officer workloads
      const workloads = calculateOfficerWorkloads(filteredTasks, filteredUsers);
      setOfficerWorkloads(workloads);

    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterTasksByDateRange = (tasks: Task[], days: number): Task[] => {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
    return tasks.filter(task => new Date(task.createdAt) >= cutoffDate);
  };

  const calculateDepartmentStats = (tasks: Task[], users: User[], departments: Department[]): DepartmentStats[] => {
    return departments.map(dept => {
      const deptUsers = users.filter(u => u.departmentId === dept.id);
      const deptUserIds = deptUsers.map(u => u.id);
      const deptTasks = tasks.filter(task => deptUserIds.includes(task.assigneeId));

      const completedTasks = deptTasks.filter(t => t.status === 'Completed');
      const pendingTasks = deptTasks.filter(t => t.status === 'Pending');
      const overdueTasks = deptTasks.filter(t => 
        new Date(t.deadline) < new Date() && t.status !== 'Completed'
      );

      const completionRate = deptTasks.length > 0 
        ? Math.round((completedTasks.length / deptTasks.length) * 100) 
        : 0;

      const avgTAT = completedTasks.length > 0 
        ? calculateAverageTAT(completedTasks) 
        : 0;

      return {
        name: dept.name,
        totalTasks: deptTasks.length,
        completedTasks: completedTasks.length,
        pendingTasks: pendingTasks.length,
        overdueTasks: overdueTasks.length,
        completionRate,
        avgTAT
      };
    });
  };

  const calculateOfficerWorkloads = (tasks: Task[], users: User[]): OfficerWorkload[] => {
    return users
      .filter(user => user.role === 'officer')
      .map(user => {
        const userTasks = tasks.filter(task => task.assigneeId === user.id);
        const completedTasks = userTasks.filter(t => t.status === 'Completed');
        const pendingTasks = userTasks.filter(t => t.status === 'Pending');

        // Determine workload based on pending tasks
        let workload: 'Low' | 'Medium' | 'High' | 'Overloaded';
        if (pendingTasks <= 3) workload = 'Low';
        else if (pendingTasks <= 6) workload = 'Medium';
        else if (pendingTasks <= 10) workload = 'High';
        else workload = 'Overloaded';

        return {
          officerId: user.id,
          officerName: user.name,
          department: user.department || 'Unknown',
          totalTasks: userTasks.length,
          completedTasks: completedTasks.length,
          pendingTasks: pendingTasks.length,
          workload
        };
      })
      .sort((a, b) => b.pendingTasks - a.pendingTasks);
  };

  const calculateAverageTAT = (completedTasks: Task[]): number => {
    const totalTAT = completedTasks.reduce((sum, task) => {
      if (task.completedAt) {
        const created = new Date(task.createdAt);
        const completed = new Date(task.completedAt);
        return sum + (completed.getTime() - created.getTime());
      }
      return sum;
    }, 0);
    return totalTAT / (completedTasks.length * 1000 * 60 * 60); // Convert to hours
  };

  const getWorkloadColor = (workload: string) => {
    switch (workload) {
      case 'Low': return 'text-green-600 bg-green-50';
      case 'Medium': return 'text-yellow-600 bg-yellow-50';
      case 'High': return 'text-orange-600 bg-orange-50';
      case 'Overloaded': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'Critical': return 'text-red-600';
      case 'High': return 'text-orange-600';
      case 'Medium': return 'text-yellow-600';
      case 'Low': return 'text-green-600';
      default: return 'text-gray-600';
    }
  };

  const exportReport = () => {
    console.log('Exporting comprehensive report...');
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

  const totalStats = {
    totalTasks: departmentStats.reduce((sum, dept) => sum + dept.totalTasks, 0),
    completedTasks: departmentStats.reduce((sum, dept) => sum + dept.completedTasks, 0),
    pendingTasks: departmentStats.reduce((sum, dept) => sum + dept.pendingTasks, 0),
    overdueTasks: departmentStats.reduce((sum, dept) => sum + dept.overdueTasks, 0),
    avgCompletionRate: departmentStats.length > 0 
      ? Math.round(departmentStats.reduce((sum, dept) => sum + dept.completionRate, 0) / departmentStats.length)
      : 0
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            {userRole === 'mc' ? 'Municipal Commissioner' : 'Additional Municipal Commissioner'} Dashboard
          </h1>
          <p className="text-gray-600 mt-1">
            {userRole === 'mc' 
              ? 'Overall municipal administration oversight' 
              : 'Departmental coordination and monitoring'
            }
          </p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={userRole}
            onChange={(e) => setUserRole(e.target.value as 'mc' | 'amc')}
            className="border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="mc">MC View</option>
            <option value="amc">AMC View</option>
          </select>
          <button
            onClick={exportReport}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            <Download className="w-4 h-4" />
            Export Report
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

          {userRole === 'mc' && (
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-gray-500" />
              <select
                value={selectedDepartment}
                onChange={(e) => setSelectedDepartment(e.target.value)}
                className="border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Departments</option>
                {departments.map(dept => (
                  <option key={dept.id} value={dept.id}>{dept.name}</option>
                ))}
              </select>
            </div>
          )}

          <div className="flex gap-2">
            <button
              onClick={() => setViewMode('overview')}
              className={`px-4 py-2 rounded ${viewMode === 'overview' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}
            >
              Overview
            </button>
            <button
              onClick={() => setViewMode('departments')}
              className={`px-4 py-2 rounded ${viewMode === 'departments' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}
            >
              Departments
            </button>
            <button
              onClick={() => setViewMode('officers')}
              className={`px-4 py-2 rounded ${viewMode === 'officers' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}
            >
              Officers
            </button>
            <button
              onClick={() => setViewMode('analytics')}
              className={`px-4 py-2 rounded ${viewMode === 'analytics' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'}`}
            >
              Analytics
            </button>
          </div>
        </div>
      </div>

      {/* Overview View */}
      {viewMode === 'overview' && (
        <div className="space-y-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Tasks</p>
                  <p className="text-2xl font-bold text-gray-900">{totalStats.totalTasks}</p>
                </div>
                <Activity className="w-8 h-8 text-blue-500" />
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Completed</p>
                  <p className="text-2xl font-bold text-gray-900">{totalStats.completedTasks}</p>
                </div>
                <CheckCircle className="w-8 h-8 text-green-500" />
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Pending</p>
                  <p className="text-2xl font-bold text-gray-900">{totalStats.pendingTasks}</p>
                </div>
                <Clock className="w-8 h-8 text-yellow-500" />
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Overdue</p>
                  <p className="text-2xl font-bold text-gray-900">{totalStats.overdueTasks}</p>
                </div>
                <AlertTriangle className="w-8 h-8 text-red-500" />
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Avg Completion</p>
                  <p className="text-2xl font-bold text-gray-900">{totalStats.avgCompletionRate}%</p>
                </div>
                <TrendingUp className="w-8 h-8 text-purple-500" />
              </div>
            </div>
          </div>

          {/* Department Performance Summary */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Department Performance Summary
            </h3>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {departmentStats.map((dept) => (
                <div key={dept.name} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex justify-between items-center mb-3">
                    <h4 className="font-semibold text-gray-900">{dept.name}</h4>
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      dept.completionRate >= 80 ? 'bg-green-100 text-green-800' :
                      dept.completionRate >= 60 ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {dept.completionRate}%
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Total:</span>
                      <span className="ml-2 font-medium">{dept.totalTasks}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Completed:</span>
                      <span className="ml-2 font-medium text-green-600">{dept.completedTasks}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Pending:</span>
                      <span className="ml-2 font-medium text-yellow-600">{dept.pendingTasks}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Overdue:</span>
                      <span className="ml-2 font-medium text-red-600">{dept.overdueTasks}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Departments View */}
      {viewMode === 'departments' && (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold">Department-wise Performance</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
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
                    Pending
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Overdue
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Completion Rate
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Avg TAT (hrs)
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {departmentStats.map((dept) => (
                  <tr key={dept.name}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {dept.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {dept.totalTasks}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-green-600">
                      {dept.completedTasks}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-yellow-600">
                      {dept.pendingTasks}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-red-600">
                      {dept.overdueTasks}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                          <div
                            className="bg-blue-600 h-2 rounded-full"
                            style={{ width: `${dept.completionRate}%` }}
                          ></div>
                        </div>
                        <span className="text-sm text-gray-900">{dept.completionRate}%</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {Math.round(dept.avgTAT)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Officers View */}
      {viewMode === 'officers' && (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold">Officer Workload Analysis</h3>
          </div>
          <div className="overflow-x-auto">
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
                    Pending
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Workload
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {officerWorkloads.map((officer) => (
                  <tr key={officer.officerId}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{officer.officerName}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {officer.department}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {officer.totalTasks}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-green-600">
                      {officer.completedTasks}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-yellow-600">
                      {officer.pendingTasks}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getWorkloadColor(officer.workload)}`}>
                        {officer.workload}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Analytics View */}
      {viewMode === 'analytics' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Task Distribution by Priority */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <PieChart className="w-5 h-5" />
              Task Distribution by Priority
            </h3>
            <div className="space-y-3">
              {['Critical', 'High', 'Medium', 'Low'].map(priority => {
                const count = tasks.filter(t => t.priority === priority).length;
                const percentage = tasks.length > 0 ? Math.round((count / tasks.length) * 100) : 0;
                return (
                  <div key={priority}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className={getPriorityColor(priority)}>{priority}</span>
                      <span>{count} ({percentage}%)</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${
                          priority === 'Critical' ? 'bg-red-500' :
                          priority === 'High' ? 'bg-orange-500' :
                          priority === 'Medium' ? 'bg-yellow-500' :
                          'bg-green-500'
                        }`}
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Department Performance Comparison */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Department Performance Comparison
            </h3>
            <div className="space-y-3">
              {departmentStats.map((dept) => (
                <div key={dept.name}>
                  <div className="flex justify-between text-sm mb-1">
                    <span>{dept.name}</span>
                    <span>{dept.completionRate}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div
                      className="bg-blue-600 h-3 rounded-full transition-all duration-500"
                      style={{ width: `${dept.completionRate}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
