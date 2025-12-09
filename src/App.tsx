import { useState, useEffect, useMemo } from 'react';
import { v4 as uuidv4 } from 'uuid';
import {
  Clock,
  Users,
  FolderOpen,
  LayoutDashboard,
  Plus,
  Trash2,
  Edit,
  Save,
  X,
  TrendingUp,
  Euro,
  AlertTriangle,
  CheckCircle,
  Pause,
  Download,
  Search,
  Calendar,
  Zap,
  Building2,
  Mail,
  Timer,
  Filter,
  ArrowUpRight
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

  // Form states
  const [customerForm, setCustomerForm] = useState({ name: '', email: '', company: '' });
  const [orderForm, setOrderForm] = useState({
    customerId: '',
    projectName: '',
    description: '',
    budgetHours: '',
    hourlyRate: '',
    startDate: new Date().toISOString().split('T')[0],
    status: 'active' as 'active' | 'completed' | 'paused'
  });
  const [timeForm, setTimeForm] = useState({
    orderId: '',
    date: new Date().toISOString().split('T')[0],
    hours: '',
    description: ''
  });

  // Quick time entry from dashboard
  const [quickTimeForm, setQuickTimeForm] = useState({
    orderId: '',
    hours: '',
    description: ''
  });

  useEffect(() => {
    saveState(state);
  }, [state]);

  const resetForms = () => {
    setCustomerForm({ name: '', email: '', company: '' });
    setOrderForm({
      customerId: '',
      projectName: '',
      description: '',
      budgetHours: '',
      hourlyRate: '',
      startDate: new Date().toISOString().split('T')[0],
      status: 'active'
    });
    setTimeForm({
      orderId: '',
      date: new Date().toISOString().split('T')[0],
      hours: '',
      description: ''
    });
    setEditingId(null);
  };

  // Customer functions
  const addCustomer = () => {
    const newCustomer: Customer = {
      id: uuidv4(),
      ...customerForm,
      createdAt: new Date()
    };
    setState(s => ({ ...s, customers: [...s.customers, newCustomer] }));
    setShowModal(null);
    resetForms();
  };

  const updateCustomer = (id: string) => {
    setState(s => ({
      ...s,
      customers: s.customers.map(c =>
        c.id === id ? { ...c, ...customerForm } : c
      )
    }));
    setShowModal(null);
    resetForms();
  };

  const deleteCustomer = (id: string) => {
    if (confirm('Kunden wirklich löschen? Alle zugehörigen Bestellungen werden ebenfalls gelöscht.')) {
      const orderIds = state.orders.filter(o => o.customerId === id).map(o => o.id);
      setState(s => ({
        ...s,
        customers: s.customers.filter(c => c.id !== id),
        orders: s.orders.filter(o => o.customerId !== id),
        timeEntries: s.timeEntries.filter(t => !orderIds.includes(t.orderId))
      }));
    }
  };

  // Order functions
  const addOrder = () => {
    const newOrder: Order = {
      id: uuidv4(),
      customerId: orderForm.customerId,
      projectName: orderForm.projectName,
      description: orderForm.description,
      budgetHours: parseFloat(orderForm.budgetHours),
      hourlyRate: parseFloat(orderForm.hourlyRate),
      startDate: new Date(orderForm.startDate),
      status: orderForm.status,
      createdAt: new Date()
    };
    setState(s => ({ ...s, orders: [...s.orders, newOrder] }));
    setShowModal(null);
    resetForms();
  };

  const updateOrder = (id: string) => {
    setState(s => ({
      ...s,
      orders: s.orders.map(o =>
        o.id === id ? {
          ...o,
          customerId: orderForm.customerId,
          projectName: orderForm.projectName,
          description: orderForm.description,
          budgetHours: parseFloat(orderForm.budgetHours),
          hourlyRate: parseFloat(orderForm.hourlyRate),
          startDate: new Date(orderForm.startDate),
          status: orderForm.status
        } : o
      )
    }));
    setShowModal(null);
    resetForms();
  };

  const deleteOrder = (id: string) => {
    if (confirm('Bestellung wirklich löschen? Alle Zeiteinträge werden ebenfalls gelöscht.')) {
      setState(s => ({
        ...s,
        orders: s.orders.filter(o => o.id !== id),
        timeEntries: s.timeEntries.filter(t => t.orderId !== id)
      }));
    }
  };

  // Time entry functions
  const addTimeEntry = () => {
    const newEntry: TimeEntry = {
      id: uuidv4(),
      orderId: timeForm.orderId,
      date: new Date(timeForm.date),
      hours: parseFloat(timeForm.hours),
      description: timeForm.description,
      createdAt: new Date()
    };
    setState(s => ({ ...s, timeEntries: [...s.timeEntries, newEntry] }));
    setShowModal(null);
    resetForms();
  };

  const deleteTimeEntry = (id: string) => {
    if (confirm('Zeiteintrag wirklich löschen?')) {
      setState(s => ({
        ...s,
        timeEntries: s.timeEntries.filter(t => t.id !== id)
      }));
    }
  };

  const getCustomerName = (customerId: string) => {
    const customer = state.customers.find(c => c.id === customerId);
    return customer ? customer.name : 'Unbekannt';
  };

  const getOrderName = (orderId: string) => {
    const order = state.orders.find(o => o.id === orderId);
    return order ? order.projectName : 'Unbekannt';
  };

  const getCustomerForOrder = (orderId: string) => {
    const order = state.orders.find(o => o.id === orderId);
    return order ? getCustomerName(order.customerId) : 'Unbekannt';
  };

  // Quick time entry
  const addQuickTimeEntry = () => {
    if (!quickTimeForm.orderId || !quickTimeForm.hours) return;
    const newEntry: TimeEntry = {
      id: uuidv4(),
      orderId: quickTimeForm.orderId,
      date: new Date(),
      hours: parseFloat(quickTimeForm.hours),
      description: quickTimeForm.description || 'Schnelleintrag',
      createdAt: new Date()
    };
    setState(s => ({ ...s, timeEntries: [...s.timeEntries, newEntry] }));
    setQuickTimeForm({ orderId: '', hours: '', description: '' });
  };

  // Filtered time entries
  const filteredTimeEntries = useMemo(() => {
    let entries = [...state.timeEntries];
    if (projectFilter) entries = entries.filter(e => e.orderId === projectFilter);
    if (dateFilter.from) entries = entries.filter(e => new Date(e.date) >= new Date(dateFilter.from));
    if (dateFilter.to) entries = entries.filter(e => new Date(e.date) <= new Date(dateFilter.to));
    return entries.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [state.timeEntries, projectFilter, dateFilter]);

  // Filtered customers
  const filteredCustomers = useMemo(() => {
    if (!searchTerm) return state.customers;
    const term = searchTerm.toLowerCase();
    return state.customers.filter(c =>
      c.name.toLowerCase().includes(term) ||
      c.company.toLowerCase().includes(term) ||
      c.email.toLowerCase().includes(term)
    );
  }, [state.customers, searchTerm]);

  // CSV Export
  const exportCSV = () => {
    const headers = ['Datum', 'Projekt', 'Kunde', 'Stunden', 'Beschreibung', 'Stundensatz', 'Betrag'];
    const rows = filteredTimeEntries.map(e => {
      const order = state.orders.find(o => o.id === e.orderId);
      const rate = order?.hourlyRate || 0;
      return [
        formatDate(e.date),
        getOrderName(e.orderId),
        getCustomerForOrder(e.orderId),
        e.hours.toString(),
        `"${e.description}"`,
        rate.toString(),
        (e.hours * rate).toFixed(2)
      ];
    });
    const csv = [headers.join(';'), ...rows.map(r => r.join(';'))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `zeiterfassung_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  // Customer stats
  const getCustomerStats = (customerId: string) => {
    const customerOrders = state.orders.filter(o => o.customerId === customerId);
    const usedBudget = customerOrders.reduce((sum, o) => sum + getOrderStats(o, state.timeEntries).usedBudget, 0);
    return { orderCount: customerOrders.length, usedBudget };
  };

  // Dashboard stats
  const totalHours = state.timeEntries.reduce((sum, t) => sum + t.hours, 0);
  const totalRevenue = state.orders.reduce((sum, o) => sum + getOrderStats(o, state.timeEntries).usedBudget, 0);
  const activeOrders = state.orders.filter(o => o.status === 'active').length;
  const overBudgetOrders = state.orders.filter(o => getOrderStats(o, state.timeEntries).isOverBudget).length;
  const thisMonthHours = state.timeEntries
    .filter(t => new Date(t.date).getMonth() === new Date().getMonth())
    .reduce((sum, t) => sum + t.hours, 0);
  const recentEntries = [...state.timeEntries]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  const formatCurrency = (amount: number) => new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(amount);
  const formatDate = (date: Date) => new Date(date).toLocaleDateString('de-DE');

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Sidebar */}
      <aside className="w-72 bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-white p-6 flex flex-col">
        <div className="mb-10">
          <h1 className="text-2xl font-bold flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
              <Timer className="w-6 h-6" />
            </div>
            ULC TimeTrack
          </h1>
          <p className="text-slate-400 text-sm mt-2">IT-Beratung Zeiterfassung</p>
        </div>

        <nav className="space-y-2 flex-1">
          {[
            { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard', color: 'from-blue-500 to-blue-600' },
            { id: 'customers', icon: Users, label: 'Kunden', color: 'from-emerald-500 to-emerald-600' },
            { id: 'orders', icon: FolderOpen, label: 'Bestellungen', color: 'from-violet-500 to-violet-600' },
            { id: 'timeEntries', icon: Clock, label: 'Zeiterfassung', color: 'from-amber-500 to-amber-600' }
          ].map(item => (
            <button
              key={item.id}
              onClick={() => setCurrentView(item.id as View)}
              className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-200 ${
                currentView === item.id
                  ? `bg-gradient-to-r ${item.color} text-white shadow-lg`
                  : 'text-slate-300 hover:bg-slate-700/50 hover:text-white'
              }`}
            >
              <item.icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
              {currentView === item.id && <ArrowUpRight className="w-4 h-4 ml-auto" />}
            </button>
          ))}
        </nav>

        {/* Quick Stats in Sidebar */}
        <div className="mt-6 p-4 bg-slate-800/50 rounded-xl border border-slate-700/50">
          <p className="text-slate-400 text-xs uppercase tracking-wider mb-3">Diesen Monat</p>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-white">{thisMonthHours.toFixed(1)}</span>
            <span className="text-slate-400">Stunden</span>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-auto">
        {/* Dashboard */}
        {currentView === 'dashboard' && (
          <div className="space-y-8">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-3xl font-bold text-slate-800">Dashboard</h2>
                <p className="text-slate-500 mt-1">Übersicht Ihrer Projekte und Zeiterfassung</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-slate-500">Heute</p>
                <p className="text-lg font-semibold text-slate-700">{new Date().toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { label: 'Gesamtstunden', value: `${totalHours.toFixed(1)}h`, icon: Clock, gradient: 'from-blue-500 to-blue-600' },
                { label: 'Umsatz', value: formatCurrency(totalRevenue), icon: Euro, gradient: 'from-emerald-500 to-emerald-600' },
                { label: 'Aktive Projekte', value: activeOrders.toString(), icon: TrendingUp, gradient: 'from-violet-500 to-violet-600' },
                { label: 'Über Budget', value: overBudgetOrders.toString(), icon: AlertTriangle, gradient: 'from-red-500 to-red-600' }
              ].map((stat, i) => (
                <div key={i} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200/60 hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-slate-500 text-sm font-medium">{stat.label}</p>
                      <p className="text-2xl font-bold text-slate-800 mt-1">{stat.value}</p>
                    </div>
                    <div className={`w-14 h-14 bg-gradient-to-br ${stat.gradient} rounded-2xl flex items-center justify-center shadow-lg`}>
                      <stat.icon className="w-7 h-7 text-white" />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Quick Time Entry */}
            {state.orders.filter(o => o.status === 'active').length > 0 && (
              <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 rounded-2xl shadow-xl">
                <div className="flex items-center gap-3 mb-4">
                  <Zap className="w-6 h-6 text-yellow-300" />
                  <h3 className="text-lg font-semibold text-white">Schnelle Zeiterfassung</h3>
                </div>
                <div className="flex gap-4 flex-wrap">
                  <select
                    value={quickTimeForm.orderId}
                    onChange={e => setQuickTimeForm(q => ({ ...q, orderId: e.target.value }))}
                    className="flex-1 min-w-[200px] px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white focus:ring-2 focus:ring-white/30"
                  >
                    <option value="" className="text-slate-800">Projekt wählen...</option>
                    {state.orders.filter(o => o.status === 'active').map(o => (
                      <option key={o.id} value={o.id} className="text-slate-800">{o.projectName}</option>
                    ))}
                  </select>
                  <input
                    type="number"
                    value={quickTimeForm.hours}
                    onChange={e => setQuickTimeForm(q => ({ ...q, hours: e.target.value }))}
                    placeholder="Stunden"
                    className="w-28 px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/60 focus:ring-2 focus:ring-white/30"
                    min="0.25"
                    step="0.25"
                  />
                  <input
                    type="text"
                    value={quickTimeForm.description}
                    onChange={e => setQuickTimeForm(q => ({ ...q, description: e.target.value }))}
                    placeholder="Beschreibung"
                    className="flex-1 min-w-[200px] px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/60 focus:ring-2 focus:ring-white/30"
                  />
                  <button
                    onClick={addQuickTimeEntry}
                    disabled={!quickTimeForm.orderId || !quickTimeForm.hours}
                    className="px-6 py-3 bg-white text-blue-600 font-semibold rounded-xl hover:bg-blue-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    <Plus className="w-5 h-5" />
                    Erfassen
                  </button>
                </div>
              </div>
            )}

            <div className="grid lg:grid-cols-2 gap-6">
              {/* Project Overview */}
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-slate-800">Projektübersicht</h3>
                  <button onClick={() => setCurrentView('orders')} className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center gap-1">
                    Alle anzeigen <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>
                {state.orders.length === 0 ? (
                  <div className="text-center py-8">
                    <FolderOpen className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                    <p className="text-slate-500">Noch keine Projekte</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {state.orders.slice(0, 4).map(order => {
                      const stats = getOrderStats(order, state.timeEntries);
                      return (
                        <div key={order.id} className="p-4 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors">
                          <div className="flex justify-between items-start mb-3">
                            <div>
                              <h4 className="font-semibold text-slate-800">{order.projectName}</h4>
                              <p className="text-sm text-slate-500">{getCustomerName(order.customerId)}</p>
                            </div>
                            <span className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                              order.status === 'active' ? 'bg-emerald-100 text-emerald-700' :
                              order.status === 'completed' ? 'bg-blue-100 text-blue-700' :
                              'bg-amber-100 text-amber-700'
                            }`}>
                              {order.status === 'active' ? 'Aktiv' : order.status === 'completed' ? 'Fertig' : 'Pause'}
                            </span>
                          </div>
                          <div className="flex justify-between text-sm text-slate-600 mb-2">
                            <span>{stats.usedHours.toFixed(1)}h / {order.budgetHours}h</span>
                            <span className={stats.remainingBudget < 0 ? 'text-red-600 font-medium' : ''}>{formatCurrency(stats.remainingBudget)} übrig</span>
                          </div>
                          <div className="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-500 ${
                                stats.percentUsed > 100 ? 'bg-gradient-to-r from-red-500 to-red-600' :
                                stats.percentUsed > 80 ? 'bg-gradient-to-r from-amber-500 to-amber-600' :
                                'bg-gradient-to-r from-emerald-500 to-emerald-600'
                              }`}
                              style={{ width: `${Math.min(stats.percentUsed, 100)}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Recent Time Entries */}
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-slate-800">Letzte Einträge</h3>
                  <button onClick={() => setCurrentView('timeEntries')} className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center gap-1">
                    Alle anzeigen <ArrowUpRight className="w-4 h-4" />
                  </button>
                </div>
                {recentEntries.length === 0 ? (
                  <div className="text-center py-8">
                    <Clock className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                    <p className="text-slate-500">Noch keine Zeiteinträge</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {recentEntries.map(entry => (
                      <div key={entry.id} className="flex items-center gap-4 p-3 bg-slate-50 rounded-xl">
                        <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                          <Clock className="w-6 h-6 text-blue-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-slate-800 truncate">{entry.description}</p>
                          <p className="text-sm text-slate-500">{getOrderName(entry.orderId)}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-slate-800">{entry.hours}h</p>
                          <p className="text-sm text-slate-500">{formatDate(entry.date)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        
        {/* Customers View */}
        {currentView === 'customers' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-3xl font-bold text-slate-800">Kunden</h2>
                <p className="text-slate-500 mt-1">{state.customers.length} Kunden insgesamt</p>
              </div>
              <button
                onClick={() => { resetForms(); setShowModal('customer'); }}
                className="flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white px-5 py-3 rounded-xl hover:from-emerald-600 hover:to-emerald-700 transition-all shadow-lg shadow-emerald-500/25"
              >
                <Plus className="w-5 h-5" />
                Neuer Kunde
              </button>
            </div>

            {/* Search */}
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                placeholder="Kunden suchen..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              />
            </div>

            {filteredCustomers.length === 0 ? (
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-12 text-center">
                <Users className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-500 text-lg">{searchTerm ? 'Keine Kunden gefunden' : 'Noch keine Kunden vorhanden'}</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredCustomers.map(customer => {
                  const stats = getCustomerStats(customer.id);
                  return (
                    <div key={customer.id} className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-6 hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between mb-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl flex items-center justify-center text-white font-bold text-lg">
                          {customer.name.charAt(0)}
                        </div>
                        <div className="flex gap-1">
                          <button
                            onClick={() => {
                              setCustomerForm({ name: customer.name, email: customer.email, company: customer.company });
                              setEditingId(customer.id);
                              setShowModal('customer');
                            }}
                            className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => deleteCustomer(customer.id)}
                            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <h3 className="font-semibold text-slate-800 text-lg">{customer.name}</h3>
                      <div className="flex items-center gap-2 text-slate-500 text-sm mt-1">
                        <Building2 className="w-4 h-4" />
                        {customer.company}
                      </div>
                      <div className="flex items-center gap-2 text-slate-500 text-sm mt-1">
                        <Mail className="w-4 h-4" />
                        {customer.email}
                      </div>
                      <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs text-slate-400 uppercase">Projekte</p>
                          <p className="font-semibold text-slate-800">{stats.orderCount}</p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-400 uppercase">Umsatz</p>
                          <p className="font-semibold text-emerald-600">{formatCurrency(stats.usedBudget)}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Orders View */}
        {currentView === 'orders' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-slate-800">Bestellungen</h2>
              <button
                onClick={() => { resetForms(); setShowModal('order'); }}
                className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                disabled={state.customers.length === 0}
              >
                <Plus className="w-4 h-4" />
                Neue Bestellung
              </button>
            </div>

            {state.customers.length === 0 && (
              <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 px-4 py-3 rounded-lg mb-4">
                Bitte erstellen Sie zuerst einen Kunden, bevor Sie Bestellungen anlegen.
              </div>
            )}
            
            {state.orders.length === 0 ? (
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-12 text-center">
                <FolderOpen className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-500">Noch keine Bestellungen vorhanden</p>
              </div>
            ) : (
              <div className="grid gap-4">
                {state.orders.map(order => {
                  const stats = getOrderStats(order, state.timeEntries);
                  return (
                    <div key={order.id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="text-lg font-semibold text-slate-800">{order.projectName}</h3>
                          <p className="text-slate-500">{getCustomerName(order.customerId)}</p>
                          <p className="text-sm text-slate-400 mt-1">{order.description}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`px-3 py-1 rounded-full text-sm font-medium flex items-center gap-1 ${
                            order.status === 'active' ? 'bg-green-100 text-green-700' :
                            order.status === 'completed' ? 'bg-blue-100 text-blue-700' :
                            'bg-yellow-100 text-yellow-700'
                          }`}>
                            {order.status === 'active' ? <CheckCircle className="w-4 h-4" /> :
                             order.status === 'completed' ? <CheckCircle className="w-4 h-4" /> :
                             <Pause className="w-4 h-4" />}
                            {order.status === 'active' ? 'Aktiv' : order.status === 'completed' ? 'Abgeschlossen' : 'Pausiert'}
                          </span>
                          <button
                            onClick={() => {
                              setOrderForm({
                                customerId: order.customerId,
                                projectName: order.projectName,
                                description: order.description,
                                budgetHours: order.budgetHours.toString(),
                                hourlyRate: order.hourlyRate.toString(),
                                startDate: new Date(order.startDate).toISOString().split('T')[0],
                                status: order.status
                              });
                              setEditingId(order.id);
                              setShowModal('order');
                            }}
                            className="text-blue-600 hover:text-blue-800 p-1"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => deleteOrder(order.id)}
                            className="text-red-600 hover:text-red-800 p-1"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                        <div className="bg-slate-50 p-3 rounded-lg">
                          <p className="text-xs text-slate-500">Budget (Stunden)</p>
                          <p className="font-semibold text-slate-800">{order.budgetHours}h</p>
                        </div>
                        <div className="bg-slate-50 p-3 rounded-lg">
                          <p className="text-xs text-slate-500">Stundensatz</p>
                          <p className="font-semibold text-slate-800">{formatCurrency(order.hourlyRate)}</p>
                        </div>
                        <div className="bg-slate-50 p-3 rounded-lg">
                          <p className="text-xs text-slate-500">Gesamtbudget</p>
                          <p className="font-semibold text-slate-800">{formatCurrency(stats.totalBudget)}</p>
                        </div>
                        <div className="bg-slate-50 p-3 rounded-lg">
                          <p className="text-xs text-slate-500">Verbleibend</p>
                          <p className={`font-semibold ${stats.remainingBudget < 0 ? 'text-red-600' : 'text-green-600'}`}>
                            {formatCurrency(stats.remainingBudget)}
                          </p>
                        </div>
                      </div>

                      <div className="mb-2 flex justify-between text-sm text-slate-600">
                        <span>Verbraucht: {stats.usedHours.toFixed(1)}h ({stats.percentUsed.toFixed(0)}%)</span>
                        <span>Startdatum: {formatDate(order.startDate)}</span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-3">
                        <div
                          className={`h-3 rounded-full transition-all ${
                            stats.percentUsed > 100 ? 'bg-red-500' :
                            stats.percentUsed > 80 ? 'bg-yellow-500' : 'bg-green-500'
                          }`}
                          style={{ width: `${Math.min(stats.percentUsed, 100)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Time Entries View */}
        {currentView === 'timeEntries' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center flex-wrap gap-4">
              <div>
                <h2 className="text-3xl font-bold text-slate-800">Zeiterfassung</h2>
                <p className="text-slate-500 mt-1">{state.timeEntries.length} Einträge insgesamt</p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={exportCSV}
                  className="flex items-center gap-2 bg-white border border-slate-200 text-slate-700 px-4 py-2.5 rounded-xl hover:bg-slate-50 transition-colors"
                  disabled={filteredTimeEntries.length === 0}
                >
                  <Download className="w-5 h-5" />
                  CSV Export
                </button>
                <button
                  onClick={() => { resetForms(); setShowModal('time'); }}
                  className="flex items-center gap-2 bg-gradient-to-r from-amber-500 to-amber-600 text-white px-5 py-2.5 rounded-xl hover:from-amber-600 hover:to-amber-700 transition-all shadow-lg shadow-amber-500/25 disabled:opacity-50"
                  disabled={state.orders.length === 0}
                >
                  <Plus className="w-5 h-5" />
                  Zeit erfassen
                </button>
              </div>
            </div>

            {state.orders.length === 0 && (
              <div className="bg-amber-50 border border-amber-200 text-amber-800 px-5 py-4 rounded-xl flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 flex-shrink-0" />
                Bitte erstellen Sie zuerst eine Bestellung.
              </div>
            )}

            {/* Filters */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-4">
              <div className="flex items-center gap-2 text-slate-600 mb-3">
                <Filter className="w-5 h-5" />
                <span className="font-medium">Filter</span>
              </div>
              <div className="flex gap-4 flex-wrap">
                <select
                  value={projectFilter}
                  onChange={e => setProjectFilter(e.target.value)}
                  className="px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                >
                  <option value="">Alle Projekte</option>
                  {state.orders.map(o => (
                    <option key={o.id} value={o.id}>{o.projectName}</option>
                  ))}
                </select>
                <div className="flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-slate-400" />
                  <input
                    type="date"
                    value={dateFilter.from}
                    onChange={e => setDateFilter(f => ({ ...f, from: e.target.value }))}
                    className="px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-amber-500"
                  />
                  <span className="text-slate-400">—</span>
                  <input
                    type="date"
                    value={dateFilter.to}
                    onChange={e => setDateFilter(f => ({ ...f, to: e.target.value }))}
                    className="px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-amber-500"
                  />
                </div>
                {(projectFilter || dateFilter.from || dateFilter.to) && (
                  <button
                    onClick={() => { setProjectFilter(''); setDateFilter({ from: '', to: '' }); }}
                    className="text-slate-500 hover:text-slate-700 text-sm flex items-center gap-1"
                  >
                    <X className="w-4 h-4" /> Filter zurücksetzen
                  </button>
                )}
              </div>
            </div>

            {filteredTimeEntries.length === 0 ? (
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 p-12 text-center">
                <Clock className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-500 text-lg">Keine Zeiteinträge gefunden</p>
              </div>
            ) : (
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200/60 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-slate-50 border-b border-slate-200">
                      <tr>
                        <th className="text-left px-6 py-4 text-sm font-semibold text-slate-600">Datum</th>
                        <th className="text-left px-6 py-4 text-sm font-semibold text-slate-600">Projekt</th>
                        <th className="text-left px-6 py-4 text-sm font-semibold text-slate-600">Kunde</th>
                        <th className="text-left px-6 py-4 text-sm font-semibold text-slate-600">Beschreibung</th>
                        <th className="text-right px-6 py-4 text-sm font-semibold text-slate-600">Stunden</th>
                        <th className="text-right px-6 py-4 text-sm font-semibold text-slate-600">Betrag</th>
                        <th className="text-right px-6 py-4 text-sm font-semibold text-slate-600"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredTimeEntries.map(entry => {
                        const order = state.orders.find(o => o.id === entry.orderId);
                        const amount = entry.hours * (order?.hourlyRate || 0);
                        return (
                          <tr key={entry.id} className="hover:bg-slate-50 transition-colors">
                            <td className="px-6 py-4 text-slate-800 font-medium">{formatDate(entry.date)}</td>
                            <td className="px-6 py-4 text-slate-600">{getOrderName(entry.orderId)}</td>
                            <td className="px-6 py-4 text-slate-500">{getCustomerForOrder(entry.orderId)}</td>
                            <td className="px-6 py-4 text-slate-600 max-w-xs truncate">{entry.description}</td>
                            <td className="px-6 py-4 text-right font-semibold text-slate-800">{entry.hours}h</td>
                            <td className="px-6 py-4 text-right font-semibold text-emerald-600">{formatCurrency(amount)}</td>
                            <td className="px-6 py-4 text-right">
                              <button
                                onClick={() => deleteTimeEntry(entry.id)}
                                className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot className="bg-slate-50 border-t border-slate-200">
                      <tr>
                        <td colSpan={4} className="px-6 py-4 text-sm font-semibold text-slate-600">Summe</td>
                        <td className="px-6 py-4 text-right font-bold text-slate-800">
                          {filteredTimeEntries.reduce((sum, e) => sum + e.hours, 0).toFixed(1)}h
                        </td>
                        <td className="px-6 py-4 text-right font-bold text-emerald-600">
                          {formatCurrency(filteredTimeEntries.reduce((sum, e) => {
                            const order = state.orders.find(o => o.id === e.orderId);
                            return sum + e.hours * (order?.hourlyRate || 0);
                          }, 0))}
                        </td>
                        <td></td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Modals */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
            <div className="flex justify-between items-center p-6 border-b border-slate-200">
              <h3 className="text-lg font-semibold text-slate-800">
                {showModal === 'customer' && (editingId ? 'Kunde bearbeiten' : 'Neuer Kunde')}
                {showModal === 'order' && (editingId ? 'Bestellung bearbeiten' : 'Neue Bestellung')}
                {showModal === 'time' && 'Zeit erfassen'}
              </h3>
              <button onClick={() => { setShowModal(null); resetForms(); }} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6">
              {/* Customer Form */}
              {showModal === 'customer' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Name</label>
                    <input
                      type="text"
                      value={customerForm.name}
                      onChange={e => setCustomerForm(f => ({ ...f, name: e.target.value }))}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Max Mustermann"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Firma</label>
                    <input
                      type="text"
                      value={customerForm.company}
                      onChange={e => setCustomerForm(f => ({ ...f, company: e.target.value }))}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Muster GmbH"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">E-Mail</label>
                    <input
                      type="email"
                      value={customerForm.email}
                      onChange={e => setCustomerForm(f => ({ ...f, email: e.target.value }))}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="max@muster.de"
                    />
                  </div>
                </div>
              )}

              {/* Order Form */}
              {showModal === 'order' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Kunde</label>
                    <select
                      value={orderForm.customerId}
                      onChange={e => setOrderForm(f => ({ ...f, customerId: e.target.value }))}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="">Kunde auswählen...</option>
                      {state.customers.map(c => (
                        <option key={c.id} value={c.id}>{c.name} ({c.company})</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Projektname</label>
                    <input
                      type="text"
                      value={orderForm.projectName}
                      onChange={e => setOrderForm(f => ({ ...f, projectName: e.target.value }))}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Website Relaunch"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Beschreibung</label>
                    <textarea
                      value={orderForm.description}
                      onChange={e => setOrderForm(f => ({ ...f, description: e.target.value }))}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      rows={2}
                      placeholder="Kurze Beschreibung des Projekts..."
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Budget (Stunden)</label>
                      <input
                        type="number"
                        value={orderForm.budgetHours}
                        onChange={e => setOrderForm(f => ({ ...f, budgetHours: e.target.value }))}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="100"
                        min="0"
                        step="0.5"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Stundensatz (€)</label>
                      <input
                        type="number"
                        value={orderForm.hourlyRate}
                        onChange={e => setOrderForm(f => ({ ...f, hourlyRate: e.target.value }))}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="120"
                        min="0"
                        step="5"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Startdatum</label>
                      <input
                        type="date"
                        value={orderForm.startDate}
                        onChange={e => setOrderForm(f => ({ ...f, startDate: e.target.value }))}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
                      <select
                        value={orderForm.status}
                        onChange={e => setOrderForm(f => ({ ...f, status: e.target.value as 'active' | 'completed' | 'paused' }))}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value="active">Aktiv</option>
                        <option value="paused">Pausiert</option>
                        <option value="completed">Abgeschlossen</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {/* Time Entry Form */}
              {showModal === 'time' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Projekt</label>
                    <select
                      value={timeForm.orderId}
                      onChange={e => setTimeForm(f => ({ ...f, orderId: e.target.value }))}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="">Projekt auswählen...</option>
                      {state.orders.filter(o => o.status === 'active').map(o => (
                        <option key={o.id} value={o.id}>{o.projectName} ({getCustomerName(o.customerId)})</option>
                      ))}
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Datum</label>
                      <input
                        type="date"
                        value={timeForm.date}
                        onChange={e => setTimeForm(f => ({ ...f, date: e.target.value }))}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Stunden</label>
                      <input
                        type="number"
                        value={timeForm.hours}
                        onChange={e => setTimeForm(f => ({ ...f, hours: e.target.value }))}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="8"
                        min="0.25"
                        step="0.25"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Beschreibung</label>
                    <textarea
                      value={timeForm.description}
                      onChange={e => setTimeForm(f => ({ ...f, description: e.target.value }))}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      rows={3}
                      placeholder="Was wurde erledigt?"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3 p-6 border-t border-slate-200">
              <button
                onClick={() => { setShowModal(null); resetForms(); }}
                className="px-4 py-2 text-slate-600 hover:text-slate-800 transition-colors"
              >
                Abbrechen
              </button>
              <button
                onClick={() => {
                  if (showModal === 'customer') {
                    if (editingId) { updateCustomer(editingId); } else { addCustomer(); }
                  } else if (showModal === 'order') {
                    if (editingId) { updateOrder(editingId); } else { addOrder(); }
                  } else if (showModal === 'time') {
                    addTimeEntry();
                  }
                }}
                className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Save className="w-4 h-4" />
                Speichern
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
