import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine, CartesianGrid, Cell
} from 'recharts';
import {
  Home, Mic, FileText, BarChart2, Settings, LogOut,
  AlertTriangle, TrendingUp, TrendingDown, Star, Trophy, Clock, X
} from 'lucide-react';

const BASE_URL = 'http://localhost:3000';

// Relative time helper
const getRelativeTime = (dateString) => {
  const diff = Date.now() - new Date(dateString).getTime()
  if (diff < 60000) return 'Just now'
  if (diff < 3600000) {
    const mins = Math.floor(diff / 60000)
    return `${mins}m ago`
  }
  const days = Math.floor(diff / 86400000)
  if (days === 0) return 'Today'
  if (days === 1) return 'Yesterday'
  if (days < 7) return `${days} days ago`
  if (days < 30) return `${Math.floor(days/7)} weeks ago`
  return new Date(dateString).toLocaleDateString('en-US', 
    { month: 'short', day: 'numeric' })
}

// Score color class helper
const getScoreColor = (score) => {
  if (score >= 75) return 'bg-green-100 text-green-700'
  if (score >= 50) return 'bg-yellow-100 text-yellow-700'
  return 'bg-red-100 text-red-700'
}

// Format time (minutes → "1h 20m")
const formatTime = (minutes) => {
  if (!minutes) return '0m'
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return h > 0 ? `${h}h ${m}m` : `${m}m`
}

const getDifficultyBadgeColor = (diff) => {
  const d = diff?.toLowerCase() || '';
  if (d === 'easy') return 'bg-blue-100 text-blue-700';
  if (d === 'hard') return 'bg-red-100 text-red-700';
  return 'bg-orange-100 text-orange-700';
};

const getSkillBarColor = (score) => {
  if (score >= 80) return 'bg-teal-500';
  if (score >= 60) return 'bg-yellow-400';
  return 'bg-red-400';
};

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-3 shadow-lg rounded-lg border border-gray-100 text-sm">
        <p className="font-semibold text-gray-800 mb-1">{label}</p>
        <p className="text-teal-600 font-medium">Score: {payload[0].value}%</p>
        {payload[0].payload.type && (
          <p className="text-gray-500 text-xs mt-1">Type: {payload[0].payload.type}</p>
        )}
      </div>
    );
  }
  return null;
};

const BarTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const { averageScore, count } = payload[0].payload;
    return (
      <div className="bg-white p-3 shadow-lg rounded-lg border border-gray-100 text-sm">
        <p className="font-semibold text-gray-800 mb-1">{label}</p>
        <p className="text-teal-600 font-medium">Average Score: {averageScore}%</p>
        {count !== undefined && (
          <p className="text-gray-500 text-xs mt-1">{count} {count === 1 ? 'session' : 'sessions'}</p>
        )}
      </div>
    );
  }
  return null;
};

const Analytics = () => {
  const navigate = useNavigate();

  const [user, setUser] = useState({ name: '', email: '' });
  const [stats, setStats] = useState({
    totalSessions: 0,
    averageScore: 0,
    bestScore: 0,
    totalTime: 0,
    streak: 0,
    weeklyChange: 0
  });
  const [scoresTrend, setScoresTrend] = useState([]);
  const [skillBreakdown, setSkillBreakdown] = useState([]);
  const [typeBreakdown, setTypeBreakdown] = useState([]);
  const [recentSessions, setRecentSessions] = useState([]);
  const [weakAreas, setWeakAreas] = useState([]);
  
  const [selectedRange, setSelectedRange] = useState('all');
  const [loading, setLoading] = useState(true);
  const [rangeLoading, setRangeLoading] = useState(false);
  const [error, setError] = useState(null);
  const [animateSkills, setAnimateSkills] = useState(false);

  const fetchRangeData = useCallback(async (range, isFirstLoad = false) => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/');
      return;
    }
    const headers = { Authorization: `Bearer ${token}` };

    if (isFirstLoad) {
      setLoading(true);
    } else {
      setRangeLoading(true);
    }
    setError(null);

    try {
      if (isFirstLoad) {
        const [summary, trend, types, skills, sessions, weak] = await Promise.all([
          axios.get(`${BASE_URL}/api/analytics/summary?range=${range}`, { headers }),
          axios.get(`${BASE_URL}/api/analytics/scores-over-time?range=${range}`, { headers }),
          axios.get(`${BASE_URL}/api/analytics/type-breakdown`, { headers }),
          axios.get(`${BASE_URL}/api/analytics/skill-breakdown`, { headers }),
          axios.get(`${BASE_URL}/api/sessions?limit=5`, { headers }),
          axios.get(`${BASE_URL}/api/analytics/weak-areas`, { headers })
        ]);
        setStats(summary.data);
        setScoresTrend(trend.data);
        setTypeBreakdown(types.data);
        setSkillBreakdown(skills.data);
        setRecentSessions(sessions.data);
        setWeakAreas(weak.data);
      } else {
        const [summary, trend] = await Promise.all([
          axios.get(`${BASE_URL}/api/analytics/summary?range=${range}`, { headers }),
          axios.get(`${BASE_URL}/api/analytics/scores-over-time?range=${range}`, { headers })
        ]);
        setStats(summary.data);
        setScoresTrend(trend.data);
      }
    } catch (err) {
      console.error("Error fetching analytics data:", err);
      setError('Failed to load analytics. Please refresh the page.');
    } finally {
      setLoading(false);
      setRangeLoading(false);
    }
  }, [navigate]);

  const fetchAll = useCallback(() => {
    setSelectedRange('all');
    fetchRangeData('all', true);
  }, [fetchRangeData]);

  useEffect(() => {
    const localUser = localStorage.getItem('user');
    if (localUser) {
      try {
        setUser(JSON.parse(localUser));
      } catch (e) {
        console.error(e);
      }
    }
    fetchAll();
  }, [fetchAll]);

  useEffect(() => {
    if (skillBreakdown.length > 0) {
      setAnimateSkills(false);
      const timer = setTimeout(() => {
        setAnimateSkills(true);
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [skillBreakdown]);

  const handleRangeChange = async (newRange) => {
    setSelectedRange(newRange);
    await fetchRangeData(newRange, false);
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  const formattedScoresTrend = scoresTrend.map(item => ({
    ...item,
    formattedDate: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }));

  return (
    <div className="flex h-screen bg-[#F8F7F4] font-sans">

      {/* SIDEBAR */}
      <aside className="w-[240px] bg-white border-r border-gray-100 fixed h-full flex flex-col justify-between z-10 shadow-sm">
        <div>
          <div className="p-6 pb-8">
            <h1 className="text-[#0F6E56] font-bold text-2xl tracking-tight">CruiseInterview</h1>
          </div>
          <nav className="px-4 space-y-1.5">
            <button onClick={() => navigate('/dashboard')} className="w-full flex items-center px-3 py-2.5 text-gray-500 hover:bg-gray-50 hover:text-gray-900 rounded-lg transition-colors">
              <Home className="w-5 h-5 mr-3" />
              Dashboard
            </button>
            <button onClick={() => navigate('/setup')} className="w-full flex items-center px-3 py-2.5 text-gray-500 hover:bg-gray-50 hover:text-gray-900 rounded-lg transition-colors">
              <Mic className="w-5 h-5 mr-3" />
              New Interview
            </button>
            <button onClick={() => navigate('/resume')} className="w-full flex items-center px-3 py-2.5 text-gray-500 hover:bg-gray-50 hover:text-gray-900 rounded-lg transition-colors">
              <FileText className="w-5 h-5 mr-3" />
              Resume
            </button>
            <a href="#" className="flex items-center px-3 py-2.5 bg-teal-50 text-teal-700 rounded-lg font-medium transition-colors">
              <BarChart2 className="w-5 h-5 mr-3" />
              Analytics
            </a>
            <button onClick={() => navigate('/settings')} className="w-full flex items-center px-3 py-2.5 text-gray-500 hover:bg-gray-50 hover:text-gray-900 rounded-lg transition-colors">
              <Settings className="w-5 h-5 mr-3" />
              Settings
            </button>
          </nav>
        </div>
        <div className="p-4 border-t border-gray-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3 truncate">
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-teal-500 to-teal-300 text-white flex items-center justify-center font-semibold text-sm flex-shrink-0 shadow-sm">
                {getInitials(user?.name)}
              </div>
              <div className="truncate">
                <p className="text-sm font-medium text-gray-900 truncate">{user?.name || 'User'}</p>
                <p className="text-xs text-gray-500 truncate">{user?.email || 'user@example.com'}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="text-gray-400 hover:text-red-500 transition-colors p-1.5 rounded-md hover:bg-red-50"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="ml-[240px] flex-1 overflow-y-auto p-8">
        <div className="max-w-[1200px] mx-auto space-y-8">

          {/* HEADER */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-semibold text-gray-800">Analytics</h1>
              <p className="text-sm text-gray-500 mt-1">Track your interview performance over time</p>
            </div>
            <div className="flex space-x-2 bg-white p-1 rounded-xl shadow-sm border border-gray-100">
              {['7days', '30days', 'all'].map((range) => (
                <button
                  key={range}
                  onClick={() => handleRangeChange(range)}
                  className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${selectedRange === range
                    ? 'bg-teal-600 text-white'
                    : 'bg-white text-gray-600 hover:bg-gray-50'
                    }`}
                >
                  {range === '7days' ? '7 days' : range === '30days' ? '30 days' : 'All time'}
                </button>
              ))}
            </div>
          </div>

          {/* ERROR BANNER */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl px-5 py-3 text-red-600 text-sm flex items-center justify-between">
              <span>{error}</span>
              <button
                onClick={fetchAll}
                className="bg-red-100 hover:bg-red-200 text-red-700 px-3 py-1 rounded-md font-medium transition-colors"
              >
                Retry
              </button>
            </div>
          )}

          {/* EMPTY STATE BANNER */}
          {!loading && recentSessions.length < 3 && (
            <div className="bg-teal-50 border border-teal-100 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm">
                  <BarChart2 className="w-6 h-6 text-teal-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-teal-900">Unlock Full Analytics</h3>
                  <p className="text-sm text-teal-700">Complete at least 3 interviews to get more accurate AI insights.</p>
                </div>
              </div>
              <button
                onClick={() => navigate('/setup')}
                className="whitespace-nowrap px-6 py-2 bg-white border border-teal-200 text-teal-700 rounded-lg hover:bg-teal-50 transition-colors font-medium text-sm shadow-sm"
              >
                Start Interview
              </button>
            </div>
          )}

          {/* SECTION 1 - Stats Overview */}
          {(loading || rangeLoading) ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {Array(4).fill(0).map((_, i) => (
                <div key={i} className="animate-pulse bg-gray-200 rounded-2xl h-32" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
                <div className="flex items-center justify-between mb-2">
                  <div className="w-10 h-10 rounded-full bg-teal-50 flex items-center justify-center">
                    <Mic className="w-5 h-5 text-teal-600" />
                  </div>
                </div>
                <div className="text-3xl font-bold text-gray-900">{stats.totalSessions}</div>
                <div className="text-sm text-gray-500 font-medium mt-1">Total Sessions</div>
                <p className="text-xs text-green-600 font-medium mt-2">Keep practicing!</p>
              </div>

              <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
                <div className="flex items-center justify-between mb-2">
                  <div className="w-10 h-10 rounded-full bg-yellow-50 flex items-center justify-center">
                    <Star className="w-5 h-5 text-yellow-600" />
                  </div>
                </div>
                <div className="flex items-end gap-2">
                  <div className="text-3xl font-bold text-gray-900">{stats.averageScore}%</div>
                  {stats.weeklyChange > 0 ? (
                    <div className="flex items-center text-green-500 mb-1">
                      <TrendingUp className="w-5 h-5 mr-0.5" />
                      <span className="text-xs font-semibold">+{stats.weeklyChange}%</span>
                    </div>
                  ) : stats.weeklyChange < 0 ? (
                    <div className="flex items-center text-red-500 mb-1">
                      <TrendingDown className="w-5 h-5 mr-0.5" />
                      <span className="text-xs font-semibold">{stats.weeklyChange}%</span>
                    </div>
                  ) : null}
                </div>
                <div className="text-sm text-gray-500 font-medium mt-1">Average Score</div>
              </div>

              <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
                <div className="flex items-center justify-between mb-2">
                  <div className="w-10 h-10 rounded-full bg-purple-50 flex items-center justify-center">
                    <Trophy className="w-5 h-5 text-purple-600" />
                  </div>
                </div>
                <div className="text-3xl font-bold text-gray-900">{stats.bestScore}%</div>
                <div className="text-sm text-gray-500 font-medium mt-1">Best Score Ever</div>
                {stats.bestScoreType ? (
                  <p className="text-xs text-gray-400 mt-2">{stats.bestScoreType}</p>
                ) : (
                  <p className="text-xs text-gray-400 mt-2">Keep it up!</p>
                )}
              </div>

              <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
                <div className="flex items-center justify-between mb-2">
                  <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center">
                    <Clock className="w-5 h-5 text-blue-600" />
                  </div>
                </div>
                <div className="text-3xl font-bold text-gray-900">{formatTime(stats.totalTime)}</div>
                <div className="text-sm text-gray-500 font-medium mt-1">Time Practiced</div>
                <p className="text-xs text-blue-600 font-medium mt-2">
                  Streak: {stats.streak} {stats.streak === 1 ? 'day' : 'days'} 🔥
                </p>
              </div>
            </div>
          )}

          {/* SECTION 2 - Score Trend Chart */}
          <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
            <h3 className="text-base font-semibold text-gray-800 mb-1">Score Trend Over Time</h3>
            <p className="text-sm text-gray-400 mb-6">Your performance across recent sessions</p>

            {(loading || rangeLoading) ? (
              <div className="animate-pulse bg-gray-200 rounded-2xl h-[280px]" />
            ) : scoresTrend.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-[280px] text-center bg-gray-50 rounded-xl p-6">
                <Trophy className="w-12 h-12 text-gray-300 mb-2" />
                <p className="text-gray-700 font-semibold text-base">No interview data yet</p>
                <p className="text-gray-400 text-sm mb-4">Complete your first interview to see your trend</p>
                <button
                  onClick={() => navigate('/setup')}
                  className="px-5 py-2 bg-teal-600 text-white rounded-lg text-sm font-medium hover:bg-teal-700 transition-colors shadow-sm"
                >
                  Start Interview
                </button>
              </div>
            ) : (
              <div className="w-full h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={formattedScoresTrend} margin={{ top: 5, right: 20, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0F6E56" stopOpacity={0.2} />
                        <stop offset="95%" stopColor="#0F6E56" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                    <XAxis dataKey="formattedDate" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9ca3af' }} dy={10} />
                    <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9ca3af' }} />
                    <Tooltip content={<CustomTooltip />} />
                    <ReferenceLine y={75} stroke="#d1d5db" strokeDasharray="3 3" label={{ position: 'insideTopRight', value: 'Target 75%', fill: '#9ca3af', fontSize: 12 }} />
                    <Line
                      type="monotone"
                      dataKey="score"
                      stroke="#0F6E56"
                      strokeWidth={2.5}
                      dot={{ r: 4, fill: '#0F6E56', strokeWidth: 0 }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* SECTION 3 - Two column layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">

            {/* LEFT - Performance by Type */}
            <div className="lg:col-span-7 bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
              <h3 className="text-base font-semibold text-gray-800 mb-1">Performance by Type</h3>
              <p className="text-sm text-gray-400 mb-6">Average score based on interview category</p>

              {loading ? (
                <div className="w-full h-[240px] bg-gray-100 rounded-xl animate-pulse"></div>
              ) : typeBreakdown.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-[240px] text-center bg-gray-50 rounded-xl p-6">
                  <p className="text-gray-500 text-sm">Try different interview types to see breakdown</p>
                </div>
              ) : (
                <div className="w-full h-[240px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={typeBreakdown} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                      <XAxis dataKey="type" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9ca3af' }} dy={10} />
                      <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9ca3af' }} />
                      <Tooltip cursor={{ fill: '#f9fafb' }} content={<BarTooltip />} />
                      <Bar
                        dataKey="averageScore"
                        radius={[6, 6, 0, 0]}
                        barSize={40}
                      >
                        {typeBreakdown.map((entry, index) => {
                          const colors = {
                            'Technical': '#0F6E56',
                            'Behavioral': '#7C3AED',
                            'System Design': '#2563EB',
                            'HR': '#D97706'
                          };
                          return <Cell key={`cell-${index}`} fill={colors[entry.type] || '#0F6E56'} />;
                        })}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            {/* RIGHT - Skill Breakdown */}
            <div className="lg:col-span-5 bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
              <h3 className="text-base font-semibold text-gray-800 mb-1">Skill Scores</h3>
              <p className="text-sm text-gray-400 mb-6">Based on AI feedback analysis</p>

              {loading ? (
                <div className="space-y-5">
                  {Array(5).fill(0).map((_, i) => (
                    <div key={i} className="animate-pulse">
                      <div className="flex justify-between mb-2">
                        <div className="w-24 h-4 bg-gray-200 rounded"></div>
                        <div className="w-8 h-4 bg-gray-200 rounded"></div>
                      </div>
                      <div className="w-full h-2 bg-gray-100 rounded-full"></div>
                    </div>
                  ))}
                </div>
              ) : skillBreakdown.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-[240px] text-center bg-gray-50 rounded-xl p-6">
                  <p className="text-gray-500 text-sm">Complete more interviews to unlock skill analysis</p>
                </div>
              ) : (
                <div className="space-y-5">
                  {skillBreakdown.map((item, idx) => (
                    <div key={idx}>
                      <div className="flex justify-between items-center mb-1.5">
                        <span className="text-sm font-medium text-gray-700">{item.skill}</span>
                        <span className="text-sm font-semibold text-gray-800">{item.score}%</span>
                      </div>
                      <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-700 ease-out ${getSkillBarColor(item.score)}`}
                          style={{ width: animateSkills ? `${item.score}%` : '0%' }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* SECTION 4 - Weak Areas */}
          {(!loading && weakAreas.length === 0) ? null : (
            <div>
              <h3 className="text-base font-semibold text-gray-800 mb-1">Areas to Improve</h3>
              <p className="text-sm text-gray-400 mb-4">Based on your recent performance</p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {loading ? (
                  Array(3).fill(0).map((_, i) => (
                    <div key={i} className="bg-white rounded-2xl shadow-sm p-5 border border-gray-100 h-32 animate-pulse"></div>
                  ))
                ) : (
                  weakAreas.map((area, idx) => {
                    const borders = ['border-l-orange-500', 'border-l-red-500', 'border-l-blue-500'];
                    const icons = ['text-orange-500', 'text-red-500', 'text-blue-500'];
                    const bgs = ['bg-orange-50', 'bg-red-50', 'bg-blue-50'];
                    return (
                      <div key={idx} className={`bg-white rounded-2xl shadow-sm p-5 border border-gray-100 border-l-[3px] ${borders[idx % 3]}`}>
                        <div className="flex items-start mb-3">
                          <div className={`w-8 h-8 rounded-full ${bgs[idx % 3]} flex items-center justify-center mr-3 flex-shrink-0 mt-0.5`}>
                            <AlertTriangle className={`w-4 h-4 ${icons[idx % 3]}`} />
                          </div>
                          <div>
                            <h4 className="font-semibold text-gray-900 text-sm">{area.area}</h4>
                            <p className="text-xs text-gray-500 mt-1 line-clamp-2">{area.suggestion}</p>
                          </div>
                        </div>
                        <button
                          onClick={() => navigate('/setup')}
                          className="text-[#0F6E56] text-xs font-semibold hover:underline mt-2 ml-11"
                        >
                          Practice Now →
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* SECTION 5 - Recent Sessions Table */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
              <div>
                <h3 className="text-base font-semibold text-gray-800 mb-1">Session History</h3>
                <p className="text-sm text-gray-400">Your most recent interview sessions</p>
              </div>
              <button className="text-sm text-[#0F6E56] font-medium hover:underline">View all</button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 text-xs uppercase tracking-wider text-gray-400">
                    <th className="px-6 py-3 font-medium">Date</th>
                    <th className="px-6 py-3 font-medium">Type</th>
                    <th className="px-6 py-3 font-medium">Role</th>
                    <th className="px-6 py-3 font-medium">Difficulty</th>
                    <th className="px-6 py-3 font-medium">Score</th>
                    <th className="px-6 py-3 font-medium">Duration</th>
                    <th className="px-6 py-3 font-medium">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {loading ? (
                    Array(5).fill(0).map((_, i) => (
                      <tr key={i} className="animate-pulse">
                        <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-20"></div></td>
                        <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-24"></div></td>
                        <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-28"></div></td>
                        <td className="px-6 py-4"><div className="h-5 bg-gray-200 rounded-full w-16"></div></td>
                        <td className="px-6 py-4"><div className="h-5 bg-gray-200 rounded-full w-12"></div></td>
                        <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-10"></div></td>
                        <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-20"></div></td>
                      </tr>
                    ))
                  ) : recentSessions.length > 0 ? (
                    recentSessions.map((session) => (
                      <tr key={session._id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 text-sm text-gray-600">{getRelativeTime(session.date)}</td>
                        <td className="px-6 py-4 text-sm font-medium text-gray-900">{session.type}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{session.role}</td>
                        <td className="px-6 py-4">
                          <span className={`px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider ${getDifficultyBadgeColor(session.difficulty)}`}>
                            {session.difficulty}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-2.5 py-1 rounded-md text-xs font-bold border ${getScoreColor(session.score)} border-opacity-50`}>
                            {session.score}%
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-500">{session.duration || '20m'}</td>
                        <td className="px-6 py-4">
                          <button
                            onClick={() => navigate(`/feedback/${session._id}`)}
                            className="text-[#0F6E56] text-sm font-medium hover:underline flex items-center"
                          >
                            View Report
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="7" className="px-6 py-8 text-center text-gray-500">
                        <p className="text-sm text-gray-500 mb-3">No interviews yet</p>
                        <button
                          onClick={() => navigate('/setup')}
                          className="text-[#0F6E56] font-medium hover:underline text-sm"
                        >
                          Start Interview →
                        </button>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      </main>

    </div>
  );
};

export default Analytics;
