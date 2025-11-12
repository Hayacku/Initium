import React, { useState, useEffect } from 'react';
import { useApp } from '../contexts/AppContext';
import { db } from '../lib/db';
import { Link } from 'react-router-dom';
import { 
  Target, 
  TrendingUp, 
  CheckCircle2, 
  Calendar, 
  Flame, 
  Trophy, 
  Zap,
  ArrowRight,
  Clock
} from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';


const Dashboard = () => {
  const { user } = useApp();
  const [stats, setStats] = useState({
    activeQuests: 0,
    habitsStreak: 0,
    todayXP: 0,
    weekProgress: 0
  });
  const [recentQuests, setRecentQuests] = useState([]);
  const [todayHabits, setTodayHabits] = useState([]);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);
  const [pinned, setPinned] = useState([]);

  useEffect(() => {
    loadDashboardData();
    loadPinned();
  }, []);

  const loadDashboardData = async () => {
    try {
      // Stats
      const quests = await db.quests.where('status').equals('in_progress').toArray();
      const habits = await db.habits.toArray();
      const maxStreak = habits.reduce((max, h) => Math.max(max, h.streak || 0), 0);
      
      const today = new Date().toDateString();
      const todayAnalytics = await db.analytics
        .where('date')
        .equals(new Date(today))
        .first();

      setStats({
        activeQuests: quests.length,
        habitsStreak: maxStreak,
        todayXP: todayAnalytics?.xpEarned || 0,
        weekProgress: 75
      });

      // Quêtes récentes
      const recent = await db.quests
        .orderBy('createdAt')
        .reverse()
        .limit(4)
        .toArray();
      setRecentQuests(recent);

      // Habitudes du jour
      setTodayHabits(habits.slice(0, 5));

      // Événements à venir
      const events = await db.events
        .where('startDate')
        .above(new Date())
        .limit(3)
        .toArray();
      setUpcomingEvents(events);

    } catch (error) {
      console.error('Error loading dashboard:', error);
    }
  };

  // Gestion des éléments épinglés
  const loadPinned = async () => {
    const pins = await db.settings.get('dashboard_pinned');
    setPinned(pins?.value || []);
  };

  const handlePin = async (item) => {
    const pins = await db.settings.get('dashboard_pinned');
    let pinnedArr = pins?.value || [];
    // Empêche les doublons
    if (!pinnedArr.find((p) => p.id === item.id)) {
      pinnedArr = [...pinnedArr, item];
      await db.settings.put({ id: 'dashboard_pinned', key: 'dashboard_pinned', value: pinnedArr });
      setPinned(pinnedArr);
    }
  };

  const handleUnpin = async (id) => {
    const pins = await db.settings.get('dashboard_pinned');
    let pinnedArr = pins?.value || [];
    pinnedArr = pinnedArr.filter((p) => p.id !== id);
    await db.settings.put({ id: 'dashboard_pinned', key: 'dashboard_pinned', value: pinnedArr });
    setPinned(pinnedArr);
  };

  return (
    <div className="space-y-8 animate-fade-in" data-testid="dashboard-page">

      {/* Header + Pinned */}
      <div>
        <h1 className="text-4xl sm:text-5xl font-bold mb-2" data-testid="dashboard-title">
          Bonjour, {user?.username} 👋
        </h1>
        <p className="text-foreground/60 text-lg">
          {format(new Date(), 'EEEE d MMMM yyyy', { locale: fr })}
        </p>
        {pinned.length > 0 && (
          <div className="mt-6">
            <h2 className="text-xl font-bold mb-2">Épinglés</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {pinned.map((item) => (
                <div key={item.id} className="card-modern relative">
                  <button
                    onClick={() => handleUnpin(item.id)}
                    className="absolute top-2 right-2 px-2 py-1 bg-red-500 text-white rounded text-xs"
                  >Retirer</button>
                  <h3 className="font-semibold text-lg mb-1">{item.title || item.name}</h3>
                  {item.xp && <p className="text-primary font-bold">{item.xp} XP</p>}
                  {item.category && <p className="text-foreground/60">{item.category}</p>}
                  {item.type && <p className="text-foreground/60">{item.type}</p>}
                  {item.date && <p className="text-foreground/40">{format(new Date(item.date), 'dd/MM/yyyy')}</p>}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6" data-testid="stats-grid">
        <div className="card-modern group" data-testid="stat-active-quests">
          <div className="flex items-start justify-between mb-4">
            <div className="p-3 bg-primary/10 rounded-xl group-hover:bg-primary/20 transition-colors">
              <Target className="w-6 h-6 text-primary" />
            </div>
            <Zap className="w-5 h-5 text-yellow-500 animate-pulse" />
          </div>
          <p className="text-3xl font-bold mb-1">{stats.activeQuests}</p>
          <p className="text-foreground/60 text-sm">Quêtes actives</p>
        </div>

        <div className="card-modern group" data-testid="stat-habits-streak">
          <div className="flex items-start justify-between mb-4">
            <div className="p-3 bg-orange-500/10 rounded-xl group-hover:bg-orange-500/20 transition-colors">
              <Flame className="w-6 h-6 text-orange-500" />
            </div>
            <TrendingUp className="w-5 h-5 text-green-500" />
          </div>
          <p className="text-3xl font-bold mb-1">{stats.habitsStreak}</p>
          <p className="text-foreground/60 text-sm">Meilleure série</p>
        </div>

        <div className="card-modern group" data-testid="stat-today-xp">
          <div className="flex items-start justify-between mb-4">
            <div className="p-3 bg-secondary/10 rounded-xl group-hover:bg-secondary/20 transition-colors">
              <Trophy className="w-6 h-6 text-secondary" />
            </div>
            <span className="text-xs font-semibold px-2 py-1 bg-green-500/20 text-green-500 rounded-full">
              +{stats.todayXP}
            </span>
          </div>
          <p className="text-3xl font-bold mb-1">{stats.todayXP} XP</p>
          <p className="text-foreground/60 text-sm">Gagnés aujourd'hui</p>
        </div>

        <div className="card-modern group" data-testid="stat-week-progress">
          <div className="flex items-start justify-between mb-4">
            <div className="p-3 bg-green-500/10 rounded-xl group-hover:bg-green-500/20 transition-colors">
              <CheckCircle2 className="w-6 h-6 text-green-500" />
            </div>
          </div>
          <p className="text-3xl font-bold mb-1">{stats.weekProgress}%</p>
          <p className="text-foreground/60 text-sm">Progression semaine</p>
          <div className="progress-bar mt-2">
            <div className="progress-fill" style={{ width: `${stats.weekProgress}%` }} />
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quêtes récentes */}
        <div className="card-modern" data-testid="recent-quests-widget">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <Target className="w-6 h-6 text-primary" />
              Quêtes récentes
            </h2>
            <Link
              to="/quests"
              className="text-primary hover:text-primary/80 transition-colors flex items-center gap-1 text-sm font-medium"
              data-testid="view-all-quests"
            >
              Voir tout
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="space-y-3">
            {recentQuests.map((quest) => (
              <div
                key={quest.id}
                className="p-4 bg-foreground/5 rounded-xl hover:bg-foreground/10 transition-colors cursor-pointer relative"
                data-testid={`quest-item-${quest.id}`}
              >
                <button
                  onClick={() => handlePin({ ...quest, type: 'quest' })}
                  className="absolute top-2 right-2 px-2 py-1 bg-primary text-white rounded text-xs"
                >Épingler</button>
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-semibold">{quest.title}</h3>
                  <span className="xp-badge text-xs">
                    <Zap className="w-3 h-3" />
                    {quest.xp} XP
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm text-foreground/60">
                  <span className={`px-2 py-1 rounded-full text-xs ${
                    quest.priority === 'high' ? 'bg-red-500/20 text-red-500' :
                    quest.priority === 'medium' ? 'bg-yellow-500/20 text-yellow-500' :
                    'bg-green-500/20 text-green-500'
                  }`}>
                    {quest.priority}
                  </span>
                  <span>•</span>
                  <span>{quest.category}</span>
                </div>
                {quest.progress !== undefined && (
                  <div className="progress-bar mt-3">
                    <div className="progress-fill" style={{ width: `${quest.progress}%` }} />
                  </div>
                )}
              </div>
            ))}
            {recentQuests.length === 0 && (
              <p className="text-center text-foreground/40 py-8">Aucune quête active</p>
            )}
          </div>
        </div>

        {/* Habitudes du jour */}
        <div className="card-modern" data-testid="today-habits-widget">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <TrendingUp className="w-6 h-6 text-primary" />
              Habitudes du jour
            </h2>
            <Link
              to="/habits"
              className="text-primary hover:text-primary/80 transition-colors flex items-center gap-1 text-sm font-medium"
              data-testid="view-all-habits"
            >
              Voir tout
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="space-y-3">
            {todayHabits.map((habit) => (
              <div
                key={habit.id}
                className="p-4 bg-foreground/5 rounded-xl hover:bg-foreground/10 transition-colors relative"
                data-testid={`habit-item-${habit.id}`}
              >
                <button
                  onClick={() => handlePin({ ...habit, type: 'habit' })}
                  className="absolute top-2 right-2 px-2 py-1 bg-primary text-white rounded text-xs"
                >Épingler</button>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <CheckCircle2 className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold">{habit.title}</h3>
                      <p className="text-sm text-foreground/60">{habit.category}</p>
                    </div>
                  </div>
                  {habit.streak > 0 && (
                    <div className="streak-fire">
                      <Flame className="w-5 h-5" />
                      {habit.streak}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {todayHabits.length === 0 && (
              <p className="text-center text-foreground/40 py-8">Aucune habitude</p>
            )}
          </div>
        </div>
      </div>

      {/* Événements à venir */}
      <div className="card-modern" data-testid="upcoming-events-widget">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Calendar className="w-6 h-6 text-primary" />
            Événements à venir
          </h2>
          <Link
            to="/agenda"
            className="text-primary hover:text-primary/80 transition-colors flex items-center gap-1 text-sm font-medium"
            data-testid="view-all-events"
          >
            Voir tout
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="space-y-3">
          {upcomingEvents.map((event) => (
            <div
              key={event.id}
              className="p-4 bg-foreground/5 rounded-xl hover:bg-foreground/10 transition-colors flex items-center gap-4 relative"
              data-testid={`event-item-${event.id}`}
            >
              <button
                onClick={() => handlePin({ ...event, type: 'event', title: event.title, date: event.startDate })}
                className="absolute top-2 right-2 px-2 py-1 bg-primary text-white rounded text-xs"
              >Épingler</button>
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex flex-col items-center justify-center">
                <span className="text-xs text-foreground/60">
                  {format(new Date(event.startDate), 'MMM', { locale: fr })}
                </span>
                <span className="text-lg font-bold">
                  {format(new Date(event.startDate), 'd')}
                </span>
              </div>
              <div className="flex-1">
                <h3 className="font-semibold">{event.title}</h3>
                <div className="flex items-center gap-2 text-sm text-foreground/60 mt-1">
                  <Clock className="w-4 h-4" />
                  {format(new Date(event.startDate), 'HH:mm')}
                </div>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                event.type === 'meeting' ? 'bg-blue-500/20 text-blue-500' :
                event.type === 'deadline' ? 'bg-red-500/20 text-red-500' :
                'bg-green-500/20 text-green-500'
              }`}>
                {event.type}
              </span>
            </div>
          ))}
          {upcomingEvents.length === 0 && (
            <p className="text-center text-foreground/40 py-8">Aucun événement à venir</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
