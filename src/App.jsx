import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Gamepad2,
  Plus,
  Search,
  Trash2,
  Edit3,
  Sun,
  Moon,
  Download,
  Upload,
  Clock,
  Play,
  CheckCircle2,
  Trophy,
  X,
  ArrowUpDown,
  Calendar
} from 'lucide-react';

const CONSOLES = [
  'PC',
  'PS5',
  'PS4',
  'Switch',
  '3DS',
  'DS',
  'GBA',
  'Wii U',
  'Wii',
  'Xbox Series X/S',
  'Xbox One',
  'Xbox 360',
  'Steam Deck',
  'Mobile',
  'Outro'
];

const STATUS_CONFIG = {
  esperando: {
    label: 'Esperando',
    icon: Clock,
    textClass: 'text-amber-600 dark:text-amber-400',
    activeCardClass: 'border-amber-500 bg-amber-50/80 dark:bg-amber-950/35 dark:border-amber-400/70',
    badgeClass: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300 border-amber-200 dark:border-amber-800/60'
  },
  jogando: {
    label: 'Jogando',
    icon: Play,
    textClass: 'text-blue-600 dark:text-sky-400',
    activeCardClass: 'border-blue-500 bg-blue-50/80 dark:bg-sky-950/40 dark:border-sky-400/70',
    badgeClass: 'bg-blue-100 text-blue-800 dark:bg-sky-900/40 dark:text-sky-300 border-blue-200 dark:border-sky-800/60'
  },
  zerado: {
    label: 'Zerado',
    icon: CheckCircle2,
    textClass: 'text-emerald-600 dark:text-emerald-400',
    activeCardClass: 'border-emerald-500 bg-emerald-50/80 dark:bg-emerald-950/35 dark:border-emerald-400/70',
    badgeClass: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60'
  },
  platinado: {
    label: 'Platinado',
    icon: Trophy,
    textClass: 'text-cyan-700 dark:text-slate-200',
    activeCardClass: 'border-cyan-600 bg-cyan-50/70 dark:bg-slate-200/10 dark:border-slate-300/70',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-200/15 dark:text-slate-100 dark:border-slate-300/40'
  }
};

const STORAGE_KEY = 'meu_backlog_jogos_v1';
const THEME_KEY = 'meu_backlog_tema';

export default function App() {
  const [games, setGames] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed)) return [];
      return parsed.map((game) => ({
        ...game,
        createdAt: game.createdAt || new Date().toISOString()
      }));
    } catch {
      return [];
    }
  });

  const [darkMode, setDarkMode] = useState(() => {
    try {
      const savedTheme = localStorage.getItem(THEME_KEY);
      if (savedTheme !== null) return savedTheme === 'dark';
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    } catch {
      return false;
    }
  });

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('todos');
  const [consoleFilter, setConsoleFilter] = useState('todos');
  const [sortOrder, setSortOrder] = useState('newest');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGame, setEditingGame] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    console: 'PC',
    status: 'esperando',
    notes: ''
  });

  const fileInputRef = useRef(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(games));
  }, [games]);

  useEffect(() => {
    localStorage.setItem(THEME_KEY, darkMode ? 'dark' : 'light');
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const openCreateModal = () => {
    setEditingGame(null);
    setFormData({
      title: '',
      console: 'PC',
      status: 'esperando',
      notes: ''
    });
    setIsModalOpen(true);
  };

  const openEditModal = (game) => {
    setEditingGame(game);
    setFormData({
      title: game.title,
      console: game.console,
      status: game.status,
      notes: game.notes || ''
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingGame(null);
  };

  const handleSaveGame = (e) => {
    e.preventDefault();
    const trimmedTitle = formData.title.trim();
    if (!trimmedTitle) return;

    if (editingGame) {
      setGames((prev) =>
        prev.map((g) =>
          g.id === editingGame.id
            ? {
                ...g,
                title: trimmedTitle,
                console: formData.console,
                status: formData.status,
                notes: formData.notes.trim()
              }
            : g
        )
      );
    } else {
      const nowIso = new Date().toISOString();
      const newGame = {
        id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
        title: trimmedTitle,
        console: formData.console,
        status: formData.status,
        notes: formData.notes.trim(),
        createdAt: nowIso
      };
      setGames((prev) => [newGame, ...prev]);
    }

    closeModal();
  };

  const handleDeleteGame = (id) => {
    if (window.confirm('Tem certeza que deseja remover este jogo da lista?')) {
      setGames((prev) => prev.filter((g) => g.id !== id));
    }
  };

  const handleQuickStatusChange = (id, newStatus) => {
    setGames((prev) =>
      prev.map((g) => (g.id === id ? { ...g, status: newStatus } : g))
    );
  };

  const handleExportJSON = () => {
    const payload = games.map((g) => ({
      id: g.id,
      title: g.title,
      console: g.console,
      status: g.status,
      notes: g.notes || '',
      createdAt: g.createdAt || new Date().toISOString()
    }));

    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json'
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const dateTag = new Date().toISOString().split('T')[0];
    link.href = url;
    link.download = `meu-backlog-${dateTag}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJSON = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target.result);
        if (!Array.isArray(parsed)) {
          alert('Formato inválido: o arquivo JSON deve conter uma lista de jogos.');
          return;
        }

        const sanitized = parsed
          .filter((item) => item && typeof item.title === 'string' && item.title.trim() !== '')
          .map((item, idx) => ({
            id: item.id || `${Date.now()}-${idx}`,
            title: item.title.trim(),
            console: item.console || 'Outro',
            status: STATUS_CONFIG[item.status] ? item.status : 'esperando',
            notes: typeof item.notes === 'string' ? item.notes : '',
            createdAt: item.createdAt || new Date().toISOString()
          }));

        setGames(sanitized);
      } catch {
        alert('Não foi possível ler o arquivo JSON. Verifique se ele é válido.');
      } finally {
        e.target.value = '';
      }
    };
    reader.readAsText(file);
  };

  const counts = useMemo(() => {
    const summary = {
      todos: games.length,
      esperando: 0,
      jogando: 0,
      zerado: 0,
      platinado: 0
    };
    games.forEach((g) => {
      if (summary[g.status] !== undefined) summary[g.status] += 1;
    });
    return summary;
  }, [games]);

  const availableConsoles = useMemo(() => {
    const setFromGames = new Set(games.map((g) => g.console));
    CONSOLES.forEach((c) => setFromGames.add(c));
    return Array.from(setFromGames);
  }, [games]);

  const filteredAndSortedGames = useMemo(() => {
    const query = search.trim().toLowerCase();

    const filtered = games.filter((game) => {
      const matchesSearch =
        !query ||
        game.title.toLowerCase().includes(query) ||
        game.console.toLowerCase().includes(query) ||
        (game.notes && game.notes.toLowerCase().includes(query));

      const matchesStatus =
        statusFilter === 'todos' || game.status === statusFilter;

      const matchesConsole =
        consoleFilter === 'todos' || game.console === consoleFilter;

      return matchesSearch && matchesStatus && matchesConsole;
    });

    return [...filtered].sort((a, b) => {
      const timeA = new Date(a.createdAt || 0).getTime();
      const timeB = new Date(b.createdAt || 0).getTime();

      if (sortOrder === 'newest') return timeB - timeA;
      if (sortOrder === 'oldest') return timeA - timeB;
      if (sortOrder === 'az') return a.title.localeCompare(b.title, 'pt-BR');
      if (sortOrder === 'za') return b.title.localeCompare(a.title, 'pt-BR');
      return 0;
    });
  }, [games, search, statusFilter, consoleFilter, sortOrder]);

  const formatDate = (isoString) => {
    if (!isoString) return '';
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return '';
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-gradient-to-br dark:from-[#0c1322] dark:via-[#121e33] dark:to-[#1a2942] dark:text-slate-100 transition-colors">
      {/* Header */}
      <header className="border-b border-zinc-200 dark:border-slate-800/80 bg-white/80 dark:bg-[#0e1729]/80 backdrop-blur sticky top-0 z-20">
        <div className="max-w-5xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-600 text-white shadow-sm">
              <Gamepad2 className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight leading-none">
                Meu Backlog
              </h1>
              <p className="text-xs text-zinc-500 dark:text-slate-400 mt-1">
                Catálogo de jogos
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleImportJSON}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Importar JSON"
              className="p-2 rounded-lg border border-zinc-200 dark:border-slate-700/80 hover:bg-zinc-100 dark:hover:bg-slate-800/80 text-zinc-600 dark:text-slate-300 transition text-sm flex items-center gap-1.5"
            >
              <Upload className="w-4 h-4" />
              <span className="hidden sm:inline">Importar</span>
            </button>

            <button
              type="button"
              onClick={handleExportJSON}
              title="Exportar JSON"
              className="p-2 rounded-lg border border-zinc-200 dark:border-slate-700/80 hover:bg-zinc-100 dark:hover:bg-slate-800/80 text-zinc-600 dark:text-slate-300 transition text-sm flex items-center gap-1.5"
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">Backup</span>
            </button>

            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              title="Alternar tema"
              className="p-2 rounded-lg border border-zinc-200 dark:border-slate-700/80 hover:bg-zinc-100 dark:hover:bg-slate-800/80 text-zinc-600 dark:text-slate-300 transition"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={openCreateModal}
              className="px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm flex items-center gap-1.5 shadow-sm transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Novo Jogo</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-6 space-y-6">
        {/* Resumo / Abas de Status */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          <button
            type="button"
            onClick={() => setStatusFilter('todos')}
            className={`p-3 rounded-xl border text-left transition
