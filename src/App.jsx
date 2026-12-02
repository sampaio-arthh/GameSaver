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
  Calendar,
  Check,
  AlertCircle
} from 'lucide-react';

// Lista exata de 15 consoles solicitados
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
  'GameCube',
  'Xbox Series X/S',
  'Xbox One',
  'Xbox 360',
  'Mobile',
  'Outro'
];

// Configuração visual e semântica dos status
const STATUS_CONFIG = {
  esperando: {
    label: 'Esperando',
    icon: Clock,
    textClass: 'text-amber-600 dark:text-amber-300',
    activeCardClass:
      'border-amber-500 bg-amber-50 dark:bg-amber-400/20 dark:border-amber-300',
    cardClass:
      'bg-amber-100/80 border-amber-300 hover:border-amber-400 dark:bg-amber-500/15 dark:border-amber-500/45 dark:hover:border-amber-400/70',
    badgeClass:
      'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300 border-amber-200 dark:border-amber-800/60'
  },
  jogando: {
    label: 'Jogando',
    icon: Play,
    textClass: 'text-blue-600 dark:text-sky-300',
    activeCardClass:
      'border-blue-500 bg-blue-50 dark:bg-sky-400/20 dark:border-sky-300',
    cardClass:
      'bg-blue-100/80 border-blue-300 hover:border-blue-400 dark:bg-sky-500/15 dark:border-sky-400/45 dark:hover:border-sky-400/75',
    badgeClass:
      'bg-blue-100 text-blue-800 dark:bg-sky-900/40 dark:text-sky-300 border-blue-200 dark:border-sky-800/60'
  },
  zerado: {
    label: 'Zerado',
    icon: CheckCircle2,
    textClass: 'text-emerald-600 dark:text-emerald-300',
    activeCardClass:
      'border-emerald-500 bg-emerald-50 dark:bg-emerald-400/20 dark:border-emerald-300',
    cardClass:
      'bg-emerald-100/80 border-emerald-300 hover:border-emerald-400 dark:bg-emerald-500/15 dark:border-emerald-400/45 dark:hover:border-emerald-400/75',
    badgeClass:
      'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60'
  },
  platinado: {
    label: 'Platinado',
    icon: Trophy,
    textClass: 'text-cyan-700 dark:text-slate-100',
    activeCardClass:
      'border-cyan-600 bg-cyan-50 dark:bg-slate-200/20 dark:border-slate-200',
    cardClass:
      'bg-cyan-100/65 border-cyan-300/90 hover:border-cyan-400 dark:bg-slate-200/15 dark:border-slate-300/45 dark:hover:border-slate-200/70',
    badgeClass:
      'bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-200/15 dark:text-slate-100 dark:border-slate-300/40'
  }
};

// 16 jogos de demonstração apenas para testar o scroll independente neste preview
const PREVIEW_SAMPLE_GAMES = [
  {
    id: 'demo-1',
    title: 'Subnautica',
    console: 'Xbox One',
    status: 'platinado',
    notes: 'Todas as conquistas completadas no modo sobrevivência.',
    createdAt: '2026-12-02T14:20:00.000Z'
  },
  {
    id: 'demo-2',
    title: 'Pokémon Fire Red',
    console: 'GBA',
    status: 'zerado',
    notes: 'Liga Pokémon vencida com Charizard e Jolteon.',
    createdAt: '2026-12-02T13:10:00.000Z'
  },
  {
    id: 'demo-3',
    title: 'Lego Batman 2',
    console: 'Xbox One',
    status: 'jogando',
    notes: 'Coletando os blocos dourados em Gotham.',
    createdAt: '2026-12-01T21:00:00.000Z'
  },
  {
    id: 'demo-4',
    title: 'Lego Marvel Superheroes 2',
    console: 'Xbox One',
    status: 'jogando',
    notes: 'Jogando em co-op no fim de semana.',
    createdAt: '2026-12-01T19:30:00.000Z'
  },
  {
    id: 'demo-5',
    title: 'The Legend of Zelda: Tears of the Kingdom',
    console: 'Switch',
    status: 'jogando',
    notes: 'Explorando as profundezas e completando santuários.',
    createdAt: '2026-12-01T15:00:00.000Z'
  },
  {
    id: 'demo-6',
    title: 'Astro Bot',
    console: 'PS5',
    status: 'platinado',
    notes: 'Todos os bots resgatados e fase final vencida!',
    createdAt: '2026-11-30T22:15:00.000Z'
  },
  {
    id: 'demo-7',
    title: 'Pokémon SoulSilver',
    console: 'DS',
    status: 'esperando',
    notes: 'Fazer a jornada completa de Johto e Kanto.',
    createdAt: '2026-11-30T18:00:00.000Z'
  },
  {
    id: 'demo-8',
    title: 'Pokémon White',
    console: 'DS',
    status: 'esperando',
    notes: 'Jogar antes do White 2.',
    createdAt: '2026-11-29T16:45:00.000Z'
  },
  {
    id: 'demo-9',
    title: 'Pokémon White 2',
    console: 'DS',
    status: 'esperando',
    notes: 'Sequência direta com pós-jogo bem completo.',
    createdAt: '2026-11-28T15:10:00.000Z'
  },
  {
    id: 'demo-10',
    title: 'Hades II',
    console: 'PC',
    status: 'zerado',
    notes: 'Rota principal finalizada, falta testar armas ocultas.',
    createdAt: '2026-11-27T20:30:00.000Z'
  },
  {
    id: 'demo-11',
    title: 'Pokémon Emerald',
    console: 'GBA',
    status: 'esperando',
    notes: 'Explorar a Battle Frontier.',
    createdAt: '2026-11-27T11:20:00.000Z'
  },
  {
    id: 'demo-12',
    title: 'Hollow Knight: Silksong',
    console: 'Switch',
    status: 'esperando',
    notes: 'Jogar no modo portátil.',
    createdAt: '2026-11-26T18:40:00.000Z'
  },
  {
    id: 'demo-13',
    title: 'Pokémon Diamond',
    console: 'DS',
    status: 'esperando',
    notes: '',
    createdAt: '2026-11-26T10:00:00.000Z'
  },
  {
    id: 'demo-14',
    title: 'Subnautica 2',
    console: 'PC',
    status: 'esperando',
    notes: 'Acompanhar o acesso antecipado.',
    createdAt: '2026-11-25T09:15:00.000Z'
  },
  {
    id: 'demo-15',
    title: 'Ghost of Yōtei',
    console: 'PS5',
    status: 'esperando',
    notes: 'Prioridade para as férias.',
    createdAt: '2026-11-24T22:00:00.000Z'
  },
  {
    id: 'demo-16',
    title: 'Pokémon X',
    console: '3DS',
    status: 'zerado',
    notes: 'Campanha principal finalizada.',
    createdAt: '2026-11-23T17:40:00.000Z'
  }
];

const STORAGE_KEY = 'gamesaver_preview_v1';
const THEME_KEY = 'gamesaver_tema_preview_v1';

export default function App() {
  const [games, setGames] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return PREVIEW_SAMPLE_GAMES;
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed)) return PREVIEW_SAMPLE_GAMES;
      return parsed.map((game) => ({
        ...game,
        createdAt: game.createdAt || new Date().toISOString()
      }));
    } catch {
      return PREVIEW_SAMPLE_GAMES;
    }
  });

  // Inicia no modo escuro por padrão para exibir o degradê azul dessaturado
  const [darkMode, setDarkMode] = useState(() => {
    try {
      const savedTheme = localStorage.getItem(THEME_KEY);
      if (savedTheme !== null) return savedTheme === 'dark';
      return true;
    } catch {
      return true;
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

  const [deletingId, setDeletingId] = useState(null);
  const [toast, setToast] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(games));
    } catch {
      // Ignora erro de quota no sandbox
    }
  }, [games]);

  useEffect(() => {
    try {
      localStorage.setItem(THEME_KEY, darkMode ? 'dark' : 'light');
    } catch {
      // Ignora erro de quota no sandbox
    }
  }, [darkMode]);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3000);
  };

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
      showToast('Jogo atualizado!');
    } else {
      const nowIso = new Date().toISOString();
      const newGame = {
        id:
          typeof crypto !== 'undefined' && crypto.randomUUID
            ? crypto.randomUUID()
            : String(Date.now()),
        title: trimmedTitle,
        console: formData.console,
        status: formData.status,
        notes: formData.notes.trim(),
        createdAt: nowIso
      };
      setGames((prev) => [newGame, ...prev]);
      showToast('Jogo adicionado ao catálogo!');
    }

    closeModal();
  };

  const handleConfirmDelete = (id) => {
    setGames((prev) => prev.filter((g) => g.id !== id));
    setDeletingId(null);
    showToast('Jogo removido.');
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
    link.download = `gamesaver-backup-${dateTag}.json`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('Backup JSON exportado!');
  };

  const handleImportJSON = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target.result);
        if (!Array.isArray(parsed)) {
          showToast('O JSON deve conter uma lista de jogos.', 'error');
          return;
        }

        const sanitized = parsed
          .filter(
            (item) =>
              item && typeof item.title === 'string' && item.title.trim() !== ''
          )
          .map((item, idx) => ({
            id: item.id || `${Date.now()}-${idx}`,
            title: item.title.trim(),
            console: item.console || 'Outro',
            status: STATUS_CONFIG[item.status] ? item.status : 'esperando',
            notes: typeof item.notes === 'string' ? item.notes : '',
            createdAt: item.createdAt || new Date().toISOString()
          }));

        setGames(sanitized);
        showToast(`${sanitized.length} jogos importados!`);
      } catch {
        showToast('Arquivo JSON inválido ou corrompido.', 'error');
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
    <div className={darkMode ? 'dark' : ''}>
      {/* Barra de scroll customizada para ambos os temas */}
      <style>{`
        .gs-scroll {
          scrollbar-width: thin;
          scrollbar-color: #f8fafc #dbe2ec;
        }
        .gs-scroll::-webkit-scrollbar {
          width: 10px;
          height: 10px;
        }
        .gs-scroll::-webkit-scrollbar-track {
          background: #dbe2ec;
          border-radius: 9999px;
        }
        .gs-scroll::-webkit-scrollbar-thumb {
          background: #f8fafc;
          border-radius: 9999px;
          border: 2px solid #dbe2ec;
        }
        .gs-scroll::-webkit-scrollbar-thumb:hover {
          background: #ffffff;
        }
        .dark .gs-scroll {
          scrollbar-color: #2d4368 #0e1729;
        }
        .dark .gs-scroll::-webkit-scrollbar-track {
          background: #0e1729;
        }
        .dark .gs-scroll::-webkit-scrollbar-thumb {
          background: #2d4368;
          border: 2px solid #0e1729;
        }
        .dark .gs-scroll::-webkit-scrollbar-thumb:hover {
          background: #3d5785;
        }
      `}</style>

      <div className="min-h-screen sm:h-screen sm:overflow-hidden flex flex-col bg-slate-200 text-zinc-900 dark:bg-gradient-to-br dark:from-[#0c1322] dark:via-[#121e33] dark:to-[#1a2942] dark:text-slate-100 transition-colors">
        {/* Toast de feedback */}
        {toast && (
          <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-2.5 rounded-xl shadow-lg border text-sm font-medium bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-zinc-800 dark:text-slate-100">
            {toast.type === 'error' ? (
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
            ) : (
              <Check className="w-4 h-4 text-emerald-500 shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
        )}

        {/* Header */}
        <header className="shrink-0 border-b border-slate-300/80 dark:border-slate-800/80 bg-slate-100/85 dark:bg-[#0e1729]/80 backdrop-blur sticky top-0 z-20">
          <div className="w-full px-5 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-indigo-600 text-white shadow-sm">
                <Gamepad2 className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-lg font-bold tracking-tight leading-none">
                  GameSaver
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
                className="px-3 py-2 rounded-lg border border-slate-300/90 dark:border-slate-700/80 bg-white dark:bg-slate-800/70 hover:bg-slate-50 dark:hover:bg-slate-800 text-zinc-700 dark:text-slate-200 transition text-sm flex items-center gap-1.5 cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                <span className="hidden sm:inline">Importar</span>
              </button>

              <button
                type="button"
                onClick={handleExportJSON}
                title="Exportar JSON"
                className="px-3 py-2 rounded-lg border border-slate-300/90 dark:border-slate-700/80 bg-white dark:bg-slate-800/70 hover:bg-slate-50 dark:hover:bg-slate-800 text-zinc-700 dark:text-slate-200 transition text-sm flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span className="hidden sm:inline">Backup</span>
              </button>

              <button
                type="button"
                onClick={() => setDarkMode((d) => !d)}
                title="Alternar tema"
                className="p-2 rounded-lg border border-slate-300/90 dark:border-slate-700/80 bg-white dark:bg-slate-800/70 hover:bg-slate-50 dark:hover:bg-slate-800 text-zinc-700 dark:text-slate-200 transition cursor-pointer"
              >
                {darkMode ? (
                  <Sun className="w-4 h-4" />
                ) : (
                  <Moon className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>
        </header>

        {/* Área Principal (97% largura horizontal) */}
        <main className="flex-1 min-h-0 w-[97%] mx-auto py-4 sm:py-5 flex flex-col sm:flex-row gap-4 lg:gap-5">
          {/* Lateral Esquerda Fixa (Contadores de Status na vertical) */}
          <aside className="w-full sm:w-44 md:w-52 lg:w-60 xl:w-64 shrink-0 sm:h-full sm:overflow-y-auto sm:pr-1 gs-scroll">
            <div className="grid grid-cols-2 sm:flex sm:flex-col gap-2.5">
              <button
                type="button"
                onClick={() => setStatusFilter('todos')}
                className={`p-3.5 rounded-xl border text-left transition cursor-pointer shadow-xs ${
                  statusFilter === 'todos'
                    ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-400/20 dark:border-indigo-300'
                    : 'border-slate-300/80 dark:border-slate-700/80 bg-white dark:bg-slate-800/70 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <span className="text-xs font-medium text-indigo-600 dark:text-indigo-300 block">
                  Todos
                </span>
                <span className="text-2xl font-bold mt-1 block">
                  {counts.todos}
                </span>
              </button>

              {Object.entries(STATUS_CONFIG).map(([key, cfg]) => {
                const Icon = cfg.icon;
                const active = statusFilter === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setStatusFilter(key)}
                    className={`p-3.5 rounded-xl border text-left transition cursor-pointer shadow-xs ${
                      active
                        ? cfg.activeCardClass
                        : 'border-slate-300/80 dark:border-slate-700/80 bg-white dark:bg-slate-800/70 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div
                      className={`flex items-center justify-between text-xs font-medium ${cfg.textClass}`}
                    >
                      <span>{cfg.label}</span>
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="text-2xl font-bold mt-1 block">
                      {counts[key]}
                    </span>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Área Direita (Controles fixos no topo + Lista com scroll próprio) */}
          <section className="flex-1 min-w-0 min-h-0 flex flex-col gap-4">
            {/* Barra de Novo Jogo, Busca, Console e Ordenação */}
            <div className="shrink-0 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={openCreateModal}
                className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm flex items-center justify-center gap-1.5 shadow-sm transition cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Novo Jogo</span>
              </button>

              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-4 h-4 text-zinc-400 dark:text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar jogo, console ou anotação..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300/80 dark:border-slate-800/90 bg-white dark:bg-slate-900/60 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="flex flex-wrap sm:flex-nowrap gap-2.5 w-full md:w-auto">
                <select
                  value={consoleFilter}
                  onChange={(e) => setConsoleFilter(e.target.value)}
                  aria-label="Filtrar por console"
                  className="flex-1 md:flex-none px-3.5 py-2.5 rounded-xl border border-slate-300/80 dark:border-slate-800/90 bg-white dark:bg-slate-900/60 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="todos">Todos os consoles</option>
                  {CONSOLES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>

                <div className="relative flex items-center flex-1 md:flex-none">
                  <ArrowUpDown className="w-4 h-4 text-zinc-400 dark:text-slate-400 absolute left-3.5 pointer-events-none" />
                  <select
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value)}
                    aria-label="Ordenar jogos"
                    className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-300/80 dark:border-slate-800/90 bg-white dark:bg-slate-900/60 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="newest">Adicionados recentemente</option>
                    <option value="oldest">Adicionados há mais tempo</option>
                    <option value="az">Nome (A - Z)</option>
                    <option value="za">Nome (Z - A)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Container de Jogos com Scroll Independente */}
            <div className="flex-1 min-h-0 sm:overflow-y-auto sm:pr-2 pb-4 gs-scroll">
              {filteredAndSortedGames.length === 0 ? (
                <div className="text-center py-16 px-4 rounded-2xl border border-dashed border-slate-400/70 dark:border-slate-700/80 bg-white/60 dark:bg-slate-900/40">
                  <Gamepad2 className="w-10 h-10 mx-auto text-zinc-400 dark:text-slate-500 mb-3 opacity-70" />
                  <h2 className="text-base font-semibold text-zinc-700 dark:text-slate-200">
                    {games.length === 0
                      ? 'Seu backlog está vazio'
                      : 'Nenhum jogo encontrado para este filtro'}
                  </h2>
                  <p className="text-sm text-zinc-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
                    {games.length === 0
                      ? 'Clique em "Novo Jogo" ao lado da busca para cadastrar o primeiro título que você planeja jogar.'
                      : 'Tente mudar o termo de busca, o console ou o status selecionado.'}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
                  {filteredAndSortedGames.map((game) => {
                    const statusInfo =
                      STATUS_CONFIG[game.status] || STATUS_CONFIG.esperando;
                    const StatusIcon = statusInfo.icon;
                    const isDeleting = deletingId === game.id;

                    return (
                      <div
                        key={game.id}
                        className={`group rounded-2xl border p-4 flex flex-col justify-between gap-4 shadow-xs hover:shadow-md transition ${statusInfo.cardClass}`}
                      >
                        <div className="space-y-2.5">
                          <div className="flex items-start justify-between gap-2">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium border border-zinc-200/80 bg-white/80 text-zinc-700 dark:bg-slate-950/50 dark:border-slate-600/50 dark:text-slate-200">
                              {game.console}
                            </span>

                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border ${statusInfo.badgeClass}`}
                            >
                              <StatusIcon className="w-3 h-3" />
                              {statusInfo.label}
                            </span>
                          </div>

                          <h3 className="font-semibold text-base leading-snug break-words">
                            {game.title}
                          </h3>

                          {game.notes && (
                            <p className="text-xs text-zinc-600 dark:text-slate-300/80 line-clamp-2">
                              {game.notes}
                            </p>
                          )}
                        </div>

                        <div className="pt-3 border-t border-zinc-300/60 dark:border-slate-700/50 space-y-2.5">
                          <div className="flex items-center justify-between text-[11px] text-zinc-500 dark:text-slate-400">
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              Adicionado em {formatDate(game.createdAt)}
                            </span>
                          </div>

                          {isDeleting ? (
                            <div className="flex items-center justify-between gap-2 bg-red-100/80 dark:bg-red-950/50 px-2.5 py-1.5 rounded-lg border border-red-300 dark:border-red-800/60">
                              <span className="text-xs font-medium text-red-700 dark:text-red-300">
                                Excluir?
                              </span>
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => setDeletingId(null)}
                                  className="px-2 py-1 text-xs rounded-md bg-white dark:bg-slate-800 text-zinc-700 dark:text-slate-200 cursor-pointer"
                                >
                                  Não
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleConfirmDelete(game.id)}
                                  className="px-2 py-1 text-xs rounded-md bg-red-600 text-white hover:bg-red-700 cursor-pointer"
                                >
                                  Sim
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex items-center justify-between gap-2">
                              <select
                                value={game.status}
                                onChange={(e) =>
                                  handleQuickStatusChange(
                                    game.id,
                                    e.target.value
                                  )
                                }
                                aria-label="Mudar status"
                                className="text-xs px-2.5 py-1.5 rounded-lg border border-zinc-200/80 dark:border-slate-700/80 bg-white/80 dark:bg-slate-900/50 text-zinc-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                              >
                                {Object.entries(STATUS_CONFIG).map(
                                  ([key, cfg]) => (
                                    <option key={key} value={key}>
                                      {cfg.label}
                                    </option>
                                  )
                                )}
                              </select>

                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => openEditModal(game)}
                                  title="Editar jogo"
                                  className="p-1.5 rounded-lg text-zinc-500 dark:text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 dark:hover:text-indigo-400 transition cursor-pointer"
                                >
                                  <Edit3 className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDeletingId(game.id)}
                                  title="Remover jogo"
                                  className="p-1.5 rounded-lg text-zinc-500 dark:text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 dark:hover:text-red-400 transition cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        </main>

        {/* Modal Adicionar / Editar */}
        {isModalOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
            onClick={closeModal}
          >
            <div
              className="w-full max-w-md rounded-2xl bg-white dark:bg-[#111b2e] border border-zinc-200 dark:border-slate-800 shadow-xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-5 py-4 border-b border-zinc-200 dark:border-slate-800 flex items-center justify-between">
                <h2 className="font-semibold text-base">
                  {editingGame ? 'Editar Jogo' : 'Adicionar Jogo'}
                </h2>
                <button
                  type="button"
                  onClick={closeModal}
                  className="p-1 rounded-lg text-zinc-400 hover:text-zinc-600 dark:hover:text-slate-200 hover:bg-zinc-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSaveGame} className="p-5 space-y-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-600 dark:text-slate-300 mb-1">
                    Nome do Jogo *
                  </label>
                  <input
                    type="text"
                    required
                    autoFocus
                    value={formData.title}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        title: e.target.value
                      }))
                    }
                    placeholder="Ex: Chrono Trigger"
                    className="w-full px-3.5 py-2 rounded-xl border border-zinc-200 dark:border-slate-700 bg-zinc-50 dark:bg-slate-900/70 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-zinc-600 dark:text-slate-300 mb-1">
                      Console
                    </label>
                    <select
                      value={formData.console}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          console: e.target.value
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-slate-700 bg-zinc-50 dark:bg-slate-900/70 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      {availableConsoles.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-zinc-600 dark:text-slate-300 mb-1">
                      Status
                    </label>
                    <select
                      value={formData.status}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          status: e.target.value
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-slate-700 bg-zinc-50 dark:bg-slate-900/70 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
                        <option key={key} value={key}>
                          {cfg.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-600 dark:text-slate-300 mb-1">
                    Anotações (opcional)
                  </label>
                  <textarea
                    rows={2}
                    value={formData.notes}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        notes: e.target.value
                      }))
                    }
                    placeholder="Ex: Jogar a versão traduzida, recomendação de amigo..."
                    className="w-full px-3.5 py-2 rounded-xl border border-zinc-200 dark:border-slate-700 bg-zinc-50 dark:bg-slate-900/70 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="px-4 py-2 rounded-xl text-sm font-medium text-zinc-600 dark:text-slate-300 hover:bg-zinc-100 dark:hover:bg-slate-800 transition cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl text-sm font-medium bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm transition cursor-pointer"
                  >
                    {editingGame ? 'Salvar Alterações' : 'Adicionar'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
