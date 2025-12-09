import { useState, useEffect, useMemo } from 'react';
import { v4 as uuidv4 } from 'uuid';
import {
  Clock, Users, FolderOpen, LayoutDashboard, Plus, Trash2, Edit, Save, X,
  TrendingUp, Euro, AlertTriangle, CheckCircle, Pause, Download, Search,
  Calendar, Zap, Building2, Mail, Timer, Filter, ArrowUpRight, Copy,
  PlayCircle, PauseCircle, CheckCircle2, BarChart3, Target, Briefcase
} from 'lucide-react';
import type { Customer, Order, TimeEntry, AppState } from './types';
import { loadState, saveState, getOrderStats } from './store';

type View = 'dashboard' | 'customers' | 'orders' | 'timeEntries';

function App() {
  const [state, setState] = useState<AppState>(() => loadState());
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [showModal, setShowModal] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState({ from: '', to: '' });
  const [projectFilter, setProjectFilter] = useState('');

  const [customerForm, setCustomerForm] = useState({ name: '', email: '', company: '' });
  const [orderForm, setOrderForm] = useState({
    customerId: '', projectName: '', description: '', budgetHours: '', hourlyRate: '',
    startDate: new Date().toISOString().split('T')[0], status: 'active' as 'active' | 'completed' | 'paused'
  });
  const [timeForm, setTimeForm] = useState({
    orderId: '', date: new Date().toISOString().split('T')[0], hours: '', description: ''
  });
  const [quickTimeForm, setQuickTimeForm] = useState({ orderId: '', hours: '', description: '' });

  useEffect(() => { saveState(state); }, [state]);

  const resetForms = () => {
    setCustomerForm({ name: '', email: '', company: '' });
    setOrderForm({ customerId: '', projectName: '', description: '', budgetHours: '', hourlyRate: '',
      startDate: new Date().toISOString().split('T')[0], status: 'active' });
    setTimeForm({ orderId: '', date: new Date().toISOString().split('T')[0], hours: '', description: '' });
    setEditingId(null);
  };

  // CRUD Operations
  const addCustomer = () => {
    setState(s => ({ ...s, customers: [...s.customers, { id: uuidv4(), ...customerForm, createdAt: new Date() }] }));
    setShowModal(null); resetForms();
  };
  const updateCustomer = (id: string) => {
    setState(s => ({ ...s, customers: s.customers.map(c => c.id === id ? { ...c, ...customerForm } : c) }));
    setShowModal(null); resetForms();
  };
  const deleteCustomer = (id: string) => {
    if (!confirm('Kunden und alle zugehörigen Daten löschen?')) return;
    const orderIds = state.orders.filter(o => o.customerId === id).map(o => o.id);
    setState(s => ({
      ...s, customers: s.customers.filter(c => c.id !== id),
      orders: s.orders.filter(o => o.customerId !== id),
      timeEntries: s.timeEntries.filter(t => !orderIds.includes(t.orderId))
    }));
  };

  const addOrder = () => {
    setState(s => ({ ...s, orders: [...s.orders, {
      id: uuidv4(), customerId: orderForm.customerId, projectName: orderForm.projectName,
      description: orderForm.description, budgetHours: parseFloat(orderForm.budgetHours),
      hourlyRate: parseFloat(orderForm.hourlyRate), startDate: new Date(orderForm.startDate),
      status: orderForm.status, createdAt: new Date()
    }] }));
    setShowModal(null); resetForms();
  };
  const updateOrder = (id: string) => {
    setState(s => ({ ...s, orders: s.orders.map(o => o.id === id ? {
      ...o, customerId: orderForm.customerId, projectName: orderForm.projectName,
      description: orderForm.description, budgetHours: parseFloat(orderForm.budgetHours),
      hourlyRate: parseFloat(orderForm.hourlyRate), startDate: new Date(orderForm.startDate),
      status: orderForm.status
    } : o) }));
    setShowModal(null); resetForms();
  };
  const deleteOrder = (id: string) => {
    if (!confirm('Bestellung löschen?')) return;
    setState(s => ({ ...s, orders: s.orders.filter(o => o.id !== id), timeEntries: s.timeEntries.filter(t => t.orderId !== id) }));
  };
  const duplicateOrder = (order: Order) => {
    setState(s => ({ ...s, orders: [...s.orders, { ...order, id: uuidv4(), projectName: `${order.projectName} (Kopie)`, createdAt: new Date() }] }));
  };
  const toggleOrderStatus = (id: string, status: 'active' | 'completed' | 'paused') => {
    setState(s => ({ ...s, orders: s.orders.map(o => o.id === id ? { ...o, status } : o) }));
  };

  const addTimeEntry = () => {
    setState(s => ({ ...s, timeEntries: [...s.timeEntries, {
      id: uuidv4(), orderId: timeForm.orderId, date: new Date(timeForm.date),
      hours: parseFloat(timeForm.hours), description: timeForm.description, createdAt: new Date()
    }] }));
    setShowModal(null); resetForms();
  };
  const updateTimeEntry = (id: string) => {
    setState(s => ({ ...s, timeEntries: s.timeEntries.map(t => t.id === id ? {
      ...t, orderId: timeForm.orderId, date: new Date(timeForm.date),
      hours: parseFloat(timeForm.hours), description: timeForm.description
    } : t) }));
    setShowModal(null); resetForms();
  };
  const deleteTimeEntry = (id: string) => {
    if (!confirm('Eintrag löschen?')) return;
    setState(s => ({ ...s, timeEntries: s.timeEntries.filter(t => t.id !== id) }));
  };
  const addQuickTimeEntry = () => {
    if (!quickTimeForm.orderId || !quickTimeForm.hours) return;
    setState(s => ({ ...s, timeEntries: [...s.timeEntries, {
      id: uuidv4(), orderId: quickTimeForm.orderId, date: new Date(),
      hours: parseFloat(quickTimeForm.hours), description: quickTimeForm.description || 'Schnelleintrag', createdAt: new Date()
    }] }));
    setQuickTimeForm({ orderId: '', hours: '', description: '' });
  };

  // Helpers
  const getCustomerName = (id: string) => state.customers.find(c => c.id === id)?.name || '—';
  const getCustomerCompany = (id: string) => state.customers.find(c => c.id === id)?.company || '';
  const getOrderName = (id: string) => state.orders.find(o => o.id === id)?.projectName || '—';
  const getCustomerForOrder = (id: string) => { const o = state.orders.find(o => o.id === id); return o ? getCustomerName(o.customerId) : '—'; };
  const getCustomerStats = (id: string) => {
    const orders = state.orders.filter(o => o.customerId === id);
    const totalBudget = orders.reduce((s, o) => s + o.budgetHours * o.hourlyRate, 0);
    const usedBudget = orders.reduce((s, o) => s + getOrderStats(o, state.timeEntries).usedBudget, 0);
    return { orderCount: orders.length, totalBudget, usedBudget, activeOrders: orders.filter(o => o.status === 'active').length };
  };

  // Filters
  const filteredTimeEntries = useMemo(() => {
    let entries = [...state.timeEntries];
    if (projectFilter) entries = entries.filter(e => e.orderId === projectFilter);
    if (dateFilter.from) entries = entries.filter(e => new Date(e.date) >= new Date(dateFilter.from));
    if (dateFilter.to) entries = entries.filter(e => new Date(e.date) <= new Date(dateFilter.to));
    return entries.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [state.timeEntries, projectFilter, dateFilter]);

  const filteredCustomers = useMemo(() => {
    if (!searchTerm) return state.customers;
    const t = searchTerm.toLowerCase();
    return state.customers.filter(c => c.name.toLowerCase().includes(t) || c.company.toLowerCase().includes(t) || c.email.toLowerCase().includes(t));
  }, [state.customers, searchTerm]);

  // Stats
  const totalHours = state.timeEntries.reduce((s, t) => s + t.hours, 0);
  const totalRevenue = state.orders.reduce((s, o) => s + getOrderStats(o, state.timeEntries).usedBudget, 0);
  const activeOrders = state.orders.filter(o => o.status === 'active').length;
  const overBudgetOrders = state.orders.filter(o => getOrderStats(o, state.timeEntries).isOverBudget).length;
  const thisMonthHours = state.timeEntries.filter(t => new Date(t.date).getMonth() === new Date().getMonth() && new Date(t.date).getFullYear() === new Date().getFullYear()).reduce((s, t) => s + t.hours, 0);
  const recentEntries = [...state.timeEntries].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 5);

  // CSV Export
  const exportCSV = () => {
    const rows = [['Datum', 'Projekt', 'Kunde', 'Stunden', 'Beschreibung', 'Stundensatz', 'Betrag'].join(';')];
    filteredTimeEntries.forEach(e => {
      const o = state.orders.find(o => o.id === e.orderId);
      rows.push([formatDate(e.date), getOrderName(e.orderId), getCustomerForOrder(e.orderId), e.hours, `"${e.description}"`, o?.hourlyRate || 0, (e.hours * (o?.hourlyRate || 0)).toFixed(2)].join(';'));
    });
    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a'); link.href = URL.createObjectURL(blob);
    link.download = `zeiterfassung_${new Date().toISOString().split('T')[0]}.csv`; link.click();
  };

  const formatCurrency = (n: number) => new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(n);
  const formatDate = (d: Date) => new Date(d).toLocaleDateString('de-DE');

  const navItems = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard', color: 'indigo' },
    { id: 'customers', icon: Users, label: 'Kunden', color: 'emerald' },
    { id: 'orders', icon: Briefcase, label: 'Projekte', color: 'violet' },
    { id: 'timeEntries', icon: Clock, label: 'Zeiten', color: 'amber' }
  ];

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside className="w-72 glass-dark text-white p-6 flex flex-col shadow-2xl">
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 rounded-2xl flex items-center justify-center shadow-lg shadow-purple-500/30">
              <Timer className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-xl font-bold">TimeTrack</h1>
              <p className="text-xs text-slate-400">IT-Beratung</p>
            </div>
          </div>
        </div>

        <nav className="space-y-1.5 flex-1">
          {navItems.map(item => (
            <button key={item.id} onClick={() => setCurrentView(item.id as View)}
              className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-300 group ${
                currentView === item.id
                  ? `bg-gradient-to-r from-${item.color}-500 to-${item.color}-600 text-white shadow-lg shadow-${item.color}-500/30`
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}>
              <item.icon className={`w-5 h-5 ${currentView !== item.id && 'group-hover:scale-110 transition-transform'}`} />
              <span className="font-medium">{item.label}</span>
              {currentView === item.id && <div className="ml-auto w-2 h-2 bg-white rounded-full" />}
            </button>
          ))}
        </nav>

        <div className="space-y-4">
          <div className="p-4 bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl border border-slate-700/50">
            <div className="flex items-center gap-2 text-slate-400 text-xs uppercase tracking-wider mb-2">
              <BarChart3 className="w-4 h-4" /> Diesen Monat
            </div>
            <div className="text-3xl font-bold text-white">{thisMonthHours.toFixed(1)}h</div>
            <div className="text-sm text-slate-400">{formatCurrency(thisMonthHours * (state.orders[0]?.hourlyRate || 100))}</div>
          </div>
          <div className="text-center text-xs text-slate-500">
            {state.customers.length} Kunden · {state.orders.length} Projekte
          </div>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 p-8 overflow-auto">
        <div className="max-w-7xl mx-auto">

          {/* Dashboard */}
          {currentView === 'dashboard' && (
            <div className="space-y-8 animate-fade-in">
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-3xl font-bold text-white mb-1">Willkommen zurück</h2>
                  <p className="text-white/60">{new Date().toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Gesamtstunden', value: `${totalHours.toFixed(0)}h`, sub: 'Alle Projekte', icon: Clock, gradient: 'from-blue-500 to-cyan-500' },
                  { label: 'Umsatz', value: formatCurrency(totalRevenue), sub: 'Erfasste Zeit', icon: Euro, gradient: 'from-emerald-500 to-teal-500' },
                  { label: 'Aktive Projekte', value: activeOrders, sub: `${state.orders.length} insgesamt`, icon: Target, gradient: 'from-violet-500 to-purple-500' },
                  { label: 'Über Budget', value: overBudgetOrders, sub: 'Achtung', icon: AlertTriangle, gradient: overBudgetOrders > 0 ? 'from-red-500 to-rose-500' : 'from-slate-400 to-slate-500' }
                ].map((stat, i) => (
                  <div key={i} className="glass rounded-2xl p-5 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-slate-500 text-sm font-medium">{stat.label}</p>
                        <p className="text-3xl font-bold text-slate-800 mt-1">{stat.value}</p>
                        <p className="text-slate-400 text-xs mt-1">{stat.sub}</p>
                      </div>
                      <div className={`w-12 h-12 bg-gradient-to-br ${stat.gradient} rounded-xl flex items-center justify-center shadow-lg`}>
                        <stat.icon className="w-6 h-6 text-white" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Quick Entry */}
              {state.orders.filter(o => o.status === 'active').length > 0 && (
                <div className="glass rounded-2xl p-6 border-2 border-dashed border-indigo-200 hover:border-indigo-400 transition-colors">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center">
                      <Zap className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-800">Schnelle Zeiterfassung</h3>
                      <p className="text-xs text-slate-500">Zeit direkt erfassen ohne Umwege</p>
                    </div>
                  </div>
                  <div className="flex gap-3 flex-wrap">
                    <select value={quickTimeForm.orderId} onChange={e => setQuickTimeForm(q => ({ ...q, orderId: e.target.value }))}
                      className="flex-1 min-w-[200px] px-4 py-3 bg-slate-50 border-0 rounded-xl focus:ring-2 focus:ring-indigo-500 text-slate-700">
                      <option value="">Projekt wählen...</option>
                      {state.orders.filter(o => o.status === 'active').map(o => (
                        <option key={o.id} value={o.id}>{o.projectName} ({getCustomerName(o.customerId)})</option>
                      ))}
                    </select>
                    <input type="number" value={quickTimeForm.hours} onChange={e => setQuickTimeForm(q => ({ ...q, hours: e.target.value }))}
                      placeholder="Std." className="w-24 px-4 py-3 bg-slate-50 border-0 rounded-xl focus:ring-2 focus:ring-indigo-500" min="0.25" step="0.25" />
                    <input type="text" value={quickTimeForm.description} onChange={e => setQuickTimeForm(q => ({ ...q, description: e.target.value }))}
                      placeholder="Was hast du gemacht?" className="flex-1 min-w-[200px] px-4 py-3 bg-slate-50 border-0 rounded-xl focus:ring-2 focus:ring-indigo-500" />
                    <button onClick={addQuickTimeEntry} disabled={!quickTimeForm.orderId || !quickTimeForm.hours}
                      className="px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-indigo-500/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2">
                      <Plus className="w-5 h-5" /> Speichern
                    </button>
                  </div>
                </div>
              )}

              <div className="grid lg:grid-cols-2 gap-6">
                {/* Projects */}
                <div className="glass rounded-2xl p-6">
                  <div className="flex items-center justify-between mb-5">
                    <h3 className="font-bold text-slate-800 text-lg">Projektübersicht</h3>
                    <button onClick={() => setCurrentView('orders')} className="text-indigo-600 hover:text-indigo-700 text-sm font-medium flex items-center gap-1">
                      Alle <ArrowUpRight className="w-4 h-4" />
                    </button>
                  </div>
                  {state.orders.length === 0 ? (
                    <div className="text-center py-10">
                      <Briefcase className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                      <p className="text-slate-500">Noch keine Projekte</p>
                      <button onClick={() => setCurrentView('orders')} className="mt-3 text-indigo-600 font-medium text-sm">Erstes Projekt anlegen →</button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {state.orders.slice(0, 4).map(order => {
                        const stats = getOrderStats(order, state.timeEntries);
                        return (
                          <div key={order.id} className="p-4 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors group">
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center gap-3">
                                <div className={`w-2 h-2 rounded-full ${order.status === 'active' ? 'bg-emerald-500' : order.status === 'paused' ? 'bg-amber-500' : 'bg-slate-400'}`} />
                                <div>
                                  <h4 className="font-semibold text-slate-800">{order.projectName}</h4>
                                  <p className="text-xs text-slate-500">{getCustomerName(order.customerId)}</p>
                                </div>
                              </div>
                              <span className="text-sm font-medium text-slate-600">{stats.usedHours.toFixed(1)}h / {order.budgetHours}h</span>
                            </div>
                            <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                              <div className={`h-full rounded-full transition-all ${stats.percentUsed > 100 ? 'bg-red-500' : stats.percentUsed > 80 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                                style={{ width: `${Math.min(stats.percentUsed, 100)}%` }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Recent */}
                <div className="glass rounded-2xl p-6">
                  <div className="flex items-center justify-between mb-5">
                    <h3 className="font-bold text-slate-800 text-lg">Letzte Einträge</h3>
                    <button onClick={() => setCurrentView('timeEntries')} className="text-indigo-600 hover:text-indigo-700 text-sm font-medium flex items-center gap-1">
                      Alle <ArrowUpRight className="w-4 h-4" />
                    </button>
                  </div>
                  {recentEntries.length === 0 ? (
                    <div className="text-center py-10">
                      <Clock className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                      <p className="text-slate-500">Noch keine Einträge</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {recentEntries.map(entry => (
                        <div key={entry.id} className="flex items-center gap-4 p-3 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors">
                          <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
                            <Clock className="w-5 h-5 text-indigo-600" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-slate-800 truncate text-sm">{entry.description}</p>
                            <p className="text-xs text-slate-500">{getOrderName(entry.orderId)}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-slate-800">{entry.hours}h</p>
                            <p className="text-xs text-slate-400">{formatDate(entry.date)}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Customers */}
          {currentView === 'customers' && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex justify-between items-center flex-wrap gap-4">
                <div>
                  <h2 className="text-3xl font-bold text-white">Kunden</h2>
                  <p className="text-white/60">{state.customers.length} Kunden verwaltet</p>
                </div>
                <button onClick={() => { resetForms(); setShowModal('customer'); }}
                  className="flex items-center gap-2 bg-white text-emerald-600 px-5 py-3 rounded-xl font-semibold hover:shadow-lg hover:shadow-emerald-500/20 transition-all">
                  <Plus className="w-5 h-5" /> Neuer Kunde
                </button>
              </div>

              <div className="glass rounded-2xl p-4">
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input type="text" placeholder="Kunden suchen..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 bg-slate-50 border-0 rounded-xl focus:ring-2 focus:ring-emerald-500" />
                </div>
              </div>

              {filteredCustomers.length === 0 ? (
                <div className="glass rounded-2xl p-16 text-center">
                  <Users className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                  <p className="text-slate-500 text-lg">{searchTerm ? 'Keine Kunden gefunden' : 'Noch keine Kunden'}</p>
                  {!searchTerm && <button onClick={() => { resetForms(); setShowModal('customer'); }} className="mt-4 text-emerald-600 font-medium">Ersten Kunden anlegen →</button>}
                </div>
              ) : (
                <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {filteredCustomers.map(customer => {
                    const stats = getCustomerStats(customer.id);
                    return (
                      <div key={customer.id} className="glass rounded-2xl p-6 hover:shadow-xl transition-all duration-300 hover:-translate-y-1 group">
                        <div className="flex items-start justify-between mb-4">
                          <div className="w-14 h-14 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-2xl flex items-center justify-center text-white text-xl font-bold shadow-lg shadow-emerald-500/30">
                            {customer.name.charAt(0)}
                          </div>
                          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={() => { setCustomerForm({ name: customer.name, email: customer.email, company: customer.company }); setEditingId(customer.id); setShowModal('customer'); }}
                              className="p-2 hover:bg-slate-100 rounded-lg transition-colors"><Edit className="w-4 h-4 text-slate-500" /></button>
                            <button onClick={() => deleteCustomer(customer.id)} className="p-2 hover:bg-red-50 rounded-lg transition-colors"><Trash2 className="w-4 h-4 text-red-500" /></button>
                          </div>
                        </div>
                        <h3 className="font-bold text-slate-800 text-lg">{customer.name}</h3>
                        <div className="flex items-center gap-2 text-slate-500 text-sm mt-1"><Building2 className="w-4 h-4" />{customer.company}</div>
                        <div className="flex items-center gap-2 text-slate-500 text-sm mt-1"><Mail className="w-4 h-4" />{customer.email}</div>
                        <div className="mt-5 pt-4 border-t border-slate-100 grid grid-cols-3 gap-2 text-center">
                          <div><p className="text-2xl font-bold text-slate-800">{stats.orderCount}</p><p className="text-xs text-slate-400">Projekte</p></div>
                          <div><p className="text-2xl font-bold text-emerald-600">{stats.activeOrders}</p><p className="text-xs text-slate-400">Aktiv</p></div>
                          <div><p className="text-lg font-bold text-slate-800">{formatCurrency(stats.usedBudget).replace('€', '')}</p><p className="text-xs text-slate-400">Umsatz</p></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Orders */}
          {currentView === 'orders' && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex justify-between items-center flex-wrap gap-4">
                <div>
                  <h2 className="text-3xl font-bold text-white">Projekte</h2>
                  <p className="text-white/60">{activeOrders} aktiv von {state.orders.length} Projekten</p>
                </div>
                <button onClick={() => { resetForms(); setShowModal('order'); }} disabled={state.customers.length === 0}
                  className="flex items-center gap-2 bg-white text-violet-600 px-5 py-3 rounded-xl font-semibold hover:shadow-lg hover:shadow-violet-500/20 transition-all disabled:opacity-50">
                  <Plus className="w-5 h-5" /> Neues Projekt
                </button>
              </div>

              {state.customers.length === 0 && (
                <div className="glass rounded-xl p-4 flex items-center gap-3 border-l-4 border-amber-500">
                  <AlertTriangle className="w-5 h-5 text-amber-600" />
                  <span className="text-slate-700">Erstellen Sie zuerst einen <button onClick={() => setCurrentView('customers')} className="text-amber-600 font-semibold hover:underline">Kunden</button>.</span>
                </div>
              )}

              {state.orders.length === 0 ? (
                <div className="glass rounded-2xl p-16 text-center">
                  <Briefcase className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                  <p className="text-slate-500 text-lg">Noch keine Projekte</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {state.orders.map(order => {
                    const stats = getOrderStats(order, state.timeEntries);
                    const customer = state.customers.find(c => c.id === order.customerId);
                    return (
                      <div key={order.id} className="glass rounded-2xl p-6 hover:shadow-xl transition-all duration-300">
                        <div className="flex flex-wrap gap-4 justify-between items-start mb-6">
                          <div className="flex items-start gap-4">
                            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${order.status === 'active' ? 'bg-emerald-100' : order.status === 'paused' ? 'bg-amber-100' : 'bg-slate-100'}`}>
                              {order.status === 'active' ? <PlayCircle className="w-7 h-7 text-emerald-600" /> : order.status === 'paused' ? <PauseCircle className="w-7 h-7 text-amber-600" /> : <CheckCircle2 className="w-7 h-7 text-slate-600" />}
                            </div>
                            <div>
                              <h3 className="text-xl font-bold text-slate-800">{order.projectName}</h3>
                              <p className="text-slate-500">{customer?.name} · {customer?.company}</p>
                              {order.description && <p className="text-sm text-slate-400 mt-1 max-w-xl">{order.description}</p>}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="flex bg-slate-100 rounded-lg p-1">
                              <button onClick={() => toggleOrderStatus(order.id, 'active')} className={`p-2 rounded-md transition-colors ${order.status === 'active' ? 'bg-white shadow text-emerald-600' : 'text-slate-400 hover:text-slate-600'}`} title="Aktiv">
                                <PlayCircle className="w-4 h-4" /></button>
                              <button onClick={() => toggleOrderStatus(order.id, 'paused')} className={`p-2 rounded-md transition-colors ${order.status === 'paused' ? 'bg-white shadow text-amber-600' : 'text-slate-400 hover:text-slate-600'}`} title="Pausiert">
                                <PauseCircle className="w-4 h-4" /></button>
                              <button onClick={() => toggleOrderStatus(order.id, 'completed')} className={`p-2 rounded-md transition-colors ${order.status === 'completed' ? 'bg-white shadow text-slate-600' : 'text-slate-400 hover:text-slate-600'}`} title="Abgeschlossen">
                                <CheckCircle2 className="w-4 h-4" /></button>
                            </div>
                            <button onClick={() => duplicateOrder(order)} className="p-2 hover:bg-slate-100 rounded-lg transition-colors" title="Duplizieren"><Copy className="w-4 h-4 text-slate-500" /></button>
                            <button onClick={() => { setOrderForm({ customerId: order.customerId, projectName: order.projectName, description: order.description, budgetHours: order.budgetHours.toString(), hourlyRate: order.hourlyRate.toString(), startDate: new Date(order.startDate).toISOString().split('T')[0], status: order.status }); setEditingId(order.id); setShowModal('order'); }}
                              className="p-2 hover:bg-slate-100 rounded-lg transition-colors"><Edit className="w-4 h-4 text-slate-500" /></button>
                            <button onClick={() => deleteOrder(order.id)} className="p-2 hover:bg-red-50 rounded-lg transition-colors"><Trash2 className="w-4 h-4 text-red-500" /></button>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-5">
                          <div className="bg-slate-50 rounded-xl p-4"><p className="text-xs text-slate-500 uppercase tracking-wide">Budget</p><p className="text-xl font-bold text-slate-800">{order.budgetHours}h</p></div>
                          <div className="bg-slate-50 rounded-xl p-4"><p className="text-xs text-slate-500 uppercase tracking-wide">Stundensatz</p><p className="text-xl font-bold text-slate-800">{formatCurrency(order.hourlyRate)}</p></div>
                          <div className="bg-slate-50 rounded-xl p-4"><p className="text-xs text-slate-500 uppercase tracking-wide">Gesamtwert</p><p className="text-xl font-bold text-slate-800">{formatCurrency(stats.totalBudget)}</p></div>
                          <div className="bg-slate-50 rounded-xl p-4"><p className="text-xs text-slate-500 uppercase tracking-wide">Verbleibend</p><p className={`text-xl font-bold ${stats.remainingBudget < 0 ? 'text-red-600' : 'text-emerald-600'}`}>{formatCurrency(stats.remainingBudget)}</p></div>
                        </div>

                        <div className="flex items-center justify-between text-sm text-slate-600 mb-2">
                          <span><strong>{stats.usedHours.toFixed(1)}h</strong> von {order.budgetHours}h ({stats.percentUsed.toFixed(0)}%)</span>
                          <span>Start: {formatDate(order.startDate)}</span>
                        </div>
                        <div className="h-3 bg-slate-200 rounded-full overflow-hidden">
                          <div className={`h-full rounded-full transition-all duration-500 ${stats.percentUsed > 100 ? 'bg-gradient-to-r from-red-500 to-rose-500' : stats.percentUsed > 80 ? 'bg-gradient-to-r from-amber-500 to-orange-500' : 'bg-gradient-to-r from-emerald-500 to-teal-500'}`}
                            style={{ width: `${Math.min(stats.percentUsed, 100)}%` }} />
                        </div>
                        {stats.isOverBudget && <p className="mt-3 text-red-600 text-sm font-medium flex items-center gap-2"><AlertTriangle className="w-4 h-4" /> Budget überschritten um {(stats.usedHours - order.budgetHours).toFixed(1)}h</p>}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Time Entries */}
          {currentView === 'timeEntries' && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex justify-between items-center flex-wrap gap-4">
                <div>
                  <h2 className="text-3xl font-bold text-white">Zeiterfassung</h2>
                  <p className="text-white/60">{filteredTimeEntries.length} Einträge</p>
                </div>
                <div className="flex gap-3">
                  <button onClick={exportCSV} disabled={filteredTimeEntries.length === 0}
                    className="flex items-center gap-2 bg-white/10 text-white px-4 py-2.5 rounded-xl font-medium hover:bg-white/20 transition-all disabled:opacity-50">
                    <Download className="w-5 h-5" /> Export
                  </button>
                  <button onClick={() => { resetForms(); setShowModal('time'); }} disabled={state.orders.length === 0}
                    className="flex items-center gap-2 bg-white text-amber-600 px-5 py-2.5 rounded-xl font-semibold hover:shadow-lg hover:shadow-amber-500/20 transition-all disabled:opacity-50">
                    <Plus className="w-5 h-5" /> Zeit erfassen
                  </button>
                </div>
              </div>

              {/* Filters */}
              <div className="glass rounded-2xl p-4">
                <div className="flex items-center gap-2 text-slate-500 text-sm font-medium mb-3"><Filter className="w-4 h-4" /> Filter</div>
                <div className="flex gap-3 flex-wrap">
                  <select value={projectFilter} onChange={e => setProjectFilter(e.target.value)}
                    className="px-4 py-2.5 bg-slate-50 border-0 rounded-xl focus:ring-2 focus:ring-amber-500 text-slate-700">
                    <option value="">Alle Projekte</option>
                    {state.orders.map(o => <option key={o.id} value={o.id}>{o.projectName}</option>)}
                  </select>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-slate-400" />
                    <input type="date" value={dateFilter.from} onChange={e => setDateFilter(f => ({ ...f, from: e.target.value }))}
                      className="px-3 py-2.5 bg-slate-50 border-0 rounded-xl focus:ring-2 focus:ring-amber-500" />
                    <span className="text-slate-300">—</span>
                    <input type="date" value={dateFilter.to} onChange={e => setDateFilter(f => ({ ...f, to: e.target.value }))}
                      className="px-3 py-2.5 bg-slate-50 border-0 rounded-xl focus:ring-2 focus:ring-amber-500" />
                  </div>
                  {(projectFilter || dateFilter.from || dateFilter.to) && (
                    <button onClick={() => { setProjectFilter(''); setDateFilter({ from: '', to: '' }); }}
                      className="text-slate-500 hover:text-slate-700 text-sm flex items-center gap-1 px-3"><X className="w-4 h-4" /> Zurücksetzen</button>
                  )}
                </div>
              </div>

              {filteredTimeEntries.length === 0 ? (
                <div className="glass rounded-2xl p-16 text-center">
                  <Clock className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                  <p className="text-slate-500 text-lg">Keine Einträge gefunden</p>
                </div>
              ) : (
                <div className="glass rounded-2xl overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200">
                          <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Datum</th>
                          <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Projekt</th>
                          <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Kunde</th>
                          <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Beschreibung</th>
                          <th className="text-right px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Stunden</th>
                          <th className="text-right px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Betrag</th>
                          <th className="px-6 py-4"></th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredTimeEntries.map(entry => {
                          const order = state.orders.find(o => o.id === entry.orderId);
                          return (
                            <tr key={entry.id} className="hover:bg-slate-50 transition-colors group">
                              <td className="px-6 py-4 font-medium text-slate-800">{formatDate(entry.date)}</td>
                              <td className="px-6 py-4 text-slate-600">{getOrderName(entry.orderId)}</td>
                              <td className="px-6 py-4 text-slate-500">{getCustomerForOrder(entry.orderId)}</td>
                              <td className="px-6 py-4 text-slate-600 max-w-xs truncate">{entry.description}</td>
                              <td className="px-6 py-4 text-right font-bold text-slate-800">{entry.hours}h</td>
                              <td className="px-6 py-4 text-right font-bold text-emerald-600">{formatCurrency(entry.hours * (order?.hourlyRate || 0))}</td>
                              <td className="px-6 py-4">
                                <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                  <button onClick={() => { setTimeForm({ orderId: entry.orderId, date: new Date(entry.date).toISOString().split('T')[0], hours: entry.hours.toString(), description: entry.description }); setEditingId(entry.id); setShowModal('time'); }}
                                    className="p-2 hover:bg-slate-100 rounded-lg"><Edit className="w-4 h-4 text-slate-500" /></button>
                                  <button onClick={() => deleteTimeEntry(entry.id)} className="p-2 hover:bg-red-50 rounded-lg"><Trash2 className="w-4 h-4 text-red-500" /></button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                      <tfoot className="bg-slate-50 border-t-2 border-slate-200">
                        <tr>
                          <td colSpan={4} className="px-6 py-4 font-bold text-slate-700">Summe</td>
                          <td className="px-6 py-4 text-right font-bold text-slate-800 text-lg">{filteredTimeEntries.reduce((s, e) => s + e.hours, 0).toFixed(1)}h</td>
                          <td className="px-6 py-4 text-right font-bold text-emerald-600 text-lg">{formatCurrency(filteredTimeEntries.reduce((s, e) => { const o = state.orders.find(o => o.id === e.orderId); return s + e.hours * (o?.hourlyRate || 0); }, 0))}</td>
                          <td></td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in" onClick={() => { setShowModal(null); resetForms(); }}>
          <div className="glass rounded-3xl shadow-2xl w-full max-w-lg" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center p-6 border-b border-slate-200">
              <div>
                <h3 className="text-xl font-bold text-slate-800">
                  {showModal === 'customer' && (editingId ? 'Kunde bearbeiten' : 'Neuer Kunde')}
                  {showModal === 'order' && (editingId ? 'Projekt bearbeiten' : 'Neues Projekt')}
                  {showModal === 'time' && (editingId ? 'Eintrag bearbeiten' : 'Zeit erfassen')}
                </h3>
                <p className="text-sm text-slate-500">
                  {showModal === 'customer' && 'Kundendaten eingeben'}
                  {showModal === 'order' && 'Projektdetails festlegen'}
                  {showModal === 'time' && 'Arbeitszeit dokumentieren'}
                </p>
              </div>
              <button onClick={() => { setShowModal(null); resetForms(); }} className="p-2 hover:bg-slate-100 rounded-xl transition-colors">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {showModal === 'customer' && (
                <>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Name *</label>
                    <input type="text" value={customerForm.name} onChange={e => setCustomerForm(f => ({ ...f, name: e.target.value }))}
                      className="w-full px-4 py-3 bg-slate-50 border-0 rounded-xl focus:ring-2 focus:ring-emerald-500 text-slate-800" placeholder="Max Mustermann" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Firma *</label>
                    <input type="text" value={customerForm.company} onChange={e => setCustomerForm(f => ({ ...f, company: e.target.value }))}
                      className="w-full px-4 py-3 bg-slate-50 border-0 rounded-xl focus:ring-2 focus:ring-emerald-500 text-slate-800" placeholder="Muster GmbH" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">E-Mail</label>
                    <input type="email" value={customerForm.email} onChange={e => setCustomerForm(f => ({ ...f, email: e.target.value }))}
                      className="w-full px-4 py-3 bg-slate-50 border-0 rounded-xl focus:ring-2 focus:ring-emerald-500 text-slate-800" placeholder="max@muster.de" />
                  </div>
                </>
              )}

              {showModal === 'order' && (
                <>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Kunde *</label>
                    <select value={orderForm.customerId} onChange={e => setOrderForm(f => ({ ...f, customerId: e.target.value }))}
                      className="w-full px-4 py-3 bg-slate-50 border-0 rounded-xl focus:ring-2 focus:ring-violet-500 text-slate-800">
                      <option value="">Kunde auswählen...</option>
                      {state.customers.map(c => <option key={c.id} value={c.id}>{c.name} ({c.company})</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Projektname *</label>
                    <input type="text" value={orderForm.projectName} onChange={e => setOrderForm(f => ({ ...f, projectName: e.target.value }))}
                      className="w-full px-4 py-3 bg-slate-50 border-0 rounded-xl focus:ring-2 focus:ring-violet-500 text-slate-800" placeholder="Website Relaunch" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Beschreibung</label>
                    <textarea value={orderForm.description} onChange={e => setOrderForm(f => ({ ...f, description: e.target.value }))}
                      className="w-full px-4 py-3 bg-slate-50 border-0 rounded-xl focus:ring-2 focus:ring-violet-500 text-slate-800 resize-none" rows={2} placeholder="Kurze Beschreibung..." />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">Budget (Stunden) *</label>
                      <input type="number" value={orderForm.budgetHours} onChange={e => setOrderForm(f => ({ ...f, budgetHours: e.target.value }))}
                        className="w-full px-4 py-3 bg-slate-50 border-0 rounded-xl focus:ring-2 focus:ring-violet-500 text-slate-800" placeholder="100" min="0" step="0.5" />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">Stundensatz (€) *</label>
                      <input type="number" value={orderForm.hourlyRate} onChange={e => setOrderForm(f => ({ ...f, hourlyRate: e.target.value }))}
                        className="w-full px-4 py-3 bg-slate-50 border-0 rounded-xl focus:ring-2 focus:ring-violet-500 text-slate-800" placeholder="120" min="0" step="5" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">Startdatum</label>
                      <input type="date" value={orderForm.startDate} onChange={e => setOrderForm(f => ({ ...f, startDate: e.target.value }))}
                        className="w-full px-4 py-3 bg-slate-50 border-0 rounded-xl focus:ring-2 focus:ring-violet-500 text-slate-800" />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">Status</label>
                      <select value={orderForm.status} onChange={e => setOrderForm(f => ({ ...f, status: e.target.value as 'active' | 'completed' | 'paused' }))}
                        className="w-full px-4 py-3 bg-slate-50 border-0 rounded-xl focus:ring-2 focus:ring-violet-500 text-slate-800">
                        <option value="active">Aktiv</option>
                        <option value="paused">Pausiert</option>
                        <option value="completed">Abgeschlossen</option>
                      </select>
                    </div>
                  </div>
                </>
              )}

              {showModal === 'time' && (
                <>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Projekt *</label>
                    <select value={timeForm.orderId} onChange={e => setTimeForm(f => ({ ...f, orderId: e.target.value }))}
                      className="w-full px-4 py-3 bg-slate-50 border-0 rounded-xl focus:ring-2 focus:ring-amber-500 text-slate-800">
                      <option value="">Projekt auswählen...</option>
                      {state.orders.filter(o => o.status === 'active').map(o => <option key={o.id} value={o.id}>{o.projectName} ({getCustomerName(o.customerId)})</option>)}
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">Datum *</label>
                      <input type="date" value={timeForm.date} onChange={e => setTimeForm(f => ({ ...f, date: e.target.value }))}
                        className="w-full px-4 py-3 bg-slate-50 border-0 rounded-xl focus:ring-2 focus:ring-amber-500 text-slate-800" />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">Stunden *</label>
                      <input type="number" value={timeForm.hours} onChange={e => setTimeForm(f => ({ ...f, hours: e.target.value }))}
                        className="w-full px-4 py-3 bg-slate-50 border-0 rounded-xl focus:ring-2 focus:ring-amber-500 text-slate-800" placeholder="8" min="0.25" step="0.25" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Beschreibung *</label>
                    <textarea value={timeForm.description} onChange={e => setTimeForm(f => ({ ...f, description: e.target.value }))}
                      className="w-full px-4 py-3 bg-slate-50 border-0 rounded-xl focus:ring-2 focus:ring-amber-500 text-slate-800 resize-none" rows={3} placeholder="Was wurde erledigt?" />
                  </div>
                </>
              )}
            </div>

            <div className="flex justify-end gap-3 p-6 border-t border-slate-200 bg-slate-50 rounded-b-3xl">
              <button onClick={() => { setShowModal(null); resetForms(); }} className="px-5 py-2.5 text-slate-600 hover:text-slate-800 font-medium rounded-xl hover:bg-slate-200 transition-colors">
                Abbrechen
              </button>
              <button onClick={() => {
                if (showModal === 'customer') { if (editingId) { updateCustomer(editingId); } else { addCustomer(); } }
                else if (showModal === 'order') { if (editingId) { updateOrder(editingId); } else { addOrder(); } }
                else if (showModal === 'time') { if (editingId) { updateTimeEntry(editingId); } else { addTimeEntry(); } }
              }}
                className={`px-6 py-2.5 text-white font-semibold rounded-xl flex items-center gap-2 transition-all hover:shadow-lg ${
                  showModal === 'customer' ? 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:shadow-emerald-500/30' :
                  showModal === 'order' ? 'bg-gradient-to-r from-violet-500 to-purple-500 hover:shadow-violet-500/30' :
                  'bg-gradient-to-r from-amber-500 to-orange-500 hover:shadow-amber-500/30'
                }`}>
                <Save className="w-4 h-4" /> Speichern
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
