import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Gamepad2,
  Plus,
  Search,
  Trash2,
  Edit3,
  Download,
  Upload,
  Clock,
  Play,
  CheckCircle2,
  Trophy,
  X,
  Moon,
  Sun,
  Filter,
  StickyNote,
  AlertCircle,
  Check
} from 'lucide-react';

// Constantes de Plataforma e Status
const CONSOLES = [
  'PC',
  'PS5',
  'PS4',
  'Switch',
  'Xbox Series',
  'Steam Deck',
  'Retro',
  'Mobile',
  'Outro'
];

const STATUS_CONFIG = {
  Esperando: {
    label: 'Esperando',
    icon: Clock,
    badgeLight: 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100',
    badgeDark: 'dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60 dark:hover:bg-amber-900/60',
    dot: 'bg-amber-500'
  },
  Jogando: {
    label: 'Jogando',
    icon: Play,
    badgeLight: 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100',
    badgeDark: 'dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800/60 dark:hover:bg-blue-900/60',
    dot: 'bg-blue-500'
  },
  Zerado: {
    label: 'Zerado',
    icon: CheckCircle2,
    badgeLight: 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100',
    badgeDark: 'dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60 dark:hover:bg-emerald-900/60',
    dot: 'bg-emerald-500'
  },
  Platinado: {
    label: 'Platinado',
    icon: Trophy,
    badgeLight: 'bg-purple-50 text-purple-700 border-purple-200 hover:bg-purple-100',
    badgeDark: 'dark:bg-purple-950/50 dark:text-purple-300 dark:border-purple-800/60 dark:hover:bg-purple-900/60',
    dot: 'bg-purple-500'
  }
};

const INITIAL_GAMES = [
  {
    id: 'exemplo-1',
    title: 'Hollow Knight: Silksong',
    console: 'Switch',
    status: 'Esperando',
    notes: 'Jogar assim que tiver um tempo livre no fim de semana.',
    createdAt: Date.now() - 300000
  },
  {
    id: 'exemplo-2',
    title: 'Baldur\'s Gate 3',
    console: 'PC',
    status: 'Jogando',
    notes: 'Ato 2 com paladino. Explorando as Torres do Luar.',
    createdAt: Date.now() - 200000
  },
  {
    id: 'exemplo-3',
    title: 'Elden Ring',
    console: 'PS5',
    status: 'Platinado',
    notes: '140 horas no total, todas as conquistas feitas antes da DLC!',
    createdAt: Date.now() - 100000
  }
];

const STORAGE_KEY = 'meu_backlog_jogos_v1';
const THEME_KEY = 'meu_backlog_tema_v1';

export default function App() {
  // Estado principal de jogos com inicialização segura do localStorage
  const [games, setGames] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (error) {
      console.error('Erro ao carregar dados do localStorage:', error);
    }
    return INITIAL_GAMES;
  });

  // Tema claro/escuro
  const [darkMode, setDarkMode] = useState(() => {
    try {
      const savedTheme = localStorage.getItem(THEME_KEY);
      if (savedTheme !== null) return JSON.parse(savedTheme);
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    } catch {
      return false;
    }
  });

  // Filtros e busca
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('Todos');
  const [consoleFilter, setConsoleFilter] = useState('Todos');

  // Controle de Modal (Criar / Editar)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGame, setEditingGame] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    console: 'PC',
    status: 'Esperando',
    notes: ''
  });
  const [formError, setFormError] = useState('');

  // Confirmação de exclusão sem usar window.confirm()
  const [deletingId, setDeletingId] = useState(null);

  // Toast de feedback sutil
  const [toast, setToast] = useState(null);
  const fileInputRef = useRef(null);

  // Salvar jogos sempre que a lista mudar
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(games));
    } catch (error) {
      console.error('Erro ao salvar no localStorage:', error);
    }
  }, [games]);

  // Salvar preferência de tema
  useEffect(() => {
    try {
      localStorage.setItem(THEME_KEY, JSON.stringify(darkMode));
    } catch (error) {
      console.error('Erro ao salvar tema:', error);
    }
  }, [darkMode]);

  // Função auxiliar para mostrar aviso temporário
  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3000);
  };

  // Estatísticas do topo
  const stats = useMemo(() => {
    return {
      total: games.length,
      esperando: games.filter((g) => g.status === 'Esperando').length,
      jogando: games.filter((g) => g.status === 'Jogando').length,
      zerado: games.filter((g) => g.status === 'Zerado').length,
      platinado: games.filter((g) => g.status === 'Platinado').length
    };
  }, [games]);

  // Lista de consoles presentes + padrões para o filtro
  const availableConsoles = useMemo(() => {
    const customConsoles = games.map((g) => g.console);
    return ['Todos', ...Array.from(new Set([...CONSOLES, ...customConsoles]))];
  }, [games]);

  // Jogos filtrados e ordenados
  const filteredGames = useMemo(() => {
    return games
      .filter((game) => {
        const matchesSearch =
          game.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (game.notes && game.notes.toLowerCase().includes(searchQuery.toLowerCase()));
        const matchesStatus = statusFilter === 'Todos' || game.status === statusFilter;
        const matchesConsole = consoleFilter === 'Todos' || game.console === consoleFilter;
        return matchesSearch && matchesStatus && matchesConsole;
      })
      .sort((a, b) => b.createdAt - a.createdAt);
  }, [games, searchQuery, statusFilter, consoleFilter]);

  // Abrir modal para novo jogo
  const openNewGameModal = () => {
    setEditingGame(null);
    setFormData({
      title: '',
      console: 'PC',
      status: 'Esperando',
      notes: ''
    });
    setFormError('');
    setIsModalOpen(true);
  };

  // Abrir modal para editar jogo existente
  const openEditGameModal = (game) => {
    setEditingGame(game);
    setFormData({
      title: game.title,
      console: game.console,
      status: game.status,
      notes: game.notes || ''
    });
    setFormError('');
    setIsModalOpen(true);
  };

  // Salvar formulário (Novo ou Edição)
  const handleSaveGame = (e) => {
    e.preventDefault();
    const trimmedTitle = formData.title.trim();
    if (!trimmedTitle) {
      setFormError('Por favor, informe o título do jogo.');
      return;
    }

    if (editingGame) {
      setGames((prev) =>
        prev.map((item) =>
          item.id === editingGame.id
            ? {
                ...item,
                title: trimmedTitle,
                console: formData.console,
                status: formData.status,
                notes: formData.notes.trim()
              }
            : item
        )
      );
      showToast('Jogo atualizado com sucesso!');
    } else {
      const newGame = {
        id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `game-${Date.now()}`,
        title: trimmedTitle,
        console: formData.console,
        status: formData.status,
        notes: formData.notes.trim(),
        createdAt: Date.now()
      };
      setGames((prev) => [newGame, ...prev]);
      showToast('Jogo adicionado ao catálogo!');
    }

    setIsModalOpen(false);
  };

  // Mudar status rapidamente direto no card
  const handleQuickStatusChange = (id, newStatus) => {
    setGames((prev) =>
      prev.map((game) => (game.id === id ? { ...game, status: newStatus } : game))
    );
    showToast(`Status alterado para "${newStatus}"`);
  };

  // Remover jogo
  const handleDeleteGame = (id) => {
    setGames((prev) => prev.filter((game) => game.id !== id));
    setDeletingId(null);
    showToast('Jogo removido da lista.');
  };

  // Exportar backup JSON
  const handleExportJSON = () => {
    try {
      const dataStr = JSON.stringify(games, null, 2);
      const blob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const date = new Date().toISOString().slice(0, 10);

      const link = document.createElement('a');
      link.href = url;
      link.download = `backlog-jogos-${date}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      showToast('Backup JSON exportado!');
    } catch (error) {
      showToast('Erro ao exportar arquivo.', 'error');
    }
  };

  // Importar backup JSON
  const handleImportJSON = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result);
        if (!Array.isArray(parsed)) {
          throw new Error('Formato inválido');
        }
        const validGames = parsed
          .filter((item) => item && typeof item.title === 'string')
          .map((item, idx) => ({
            id: item.id || `imported-${Date.now()}-${idx}`,
            title: item.title.trim(),
            console: item.console || 'Outro',
            status: STATUS_CONFIG[item.status] ? item.status : 'Esperando',
            notes: item.notes || '',
            createdAt: item.createdAt || Date.now() - idx * 1000
          }));

        setGames(validGames);
        showToast(`${validGames.length} jogos importados com sucesso!`);
      } catch (err) {
        showToast('Arquivo JSON inválido ou corrompido.', 'error');
      } finally {
        e.target.value = '';
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 transition-colors duration-200 font-sans">
        {/* Notificação Toast Discreta */}
        {toast && (
          <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg border text-sm font-medium animate-fade-in bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-100">
            {toast.type === 'error' ? (
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
            ) : (
              <Check className="w-4 h-4 text-emerald-500 shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
        )}

        {/* Cabeçalho */}
        <header className="border-b border-zinc-200/80 dark:border-zinc-800/80 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md sticky top-0 z-30">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 flex items-center justify-center shadow-sm">
                <Gamepad2 className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-lg sm:text-xl font-semibold tracking-tight">
                  Meu Backlog
                </h1>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Catálogo pessoal de jogos
                </p>
              </div>
            </div>

            {/* Ações Secundárias (Backup + Tema) e Botão Principal */}
            <div className="flex items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleImportJSON}
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                title="Importar JSON"
                className="p-2.5 rounded-lg text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                <Upload className="w-4 h-4" />
              </button>
              <button
                onClick={handleExportJSON}
                title="Exportar Backup JSON"
                className="p-2.5 rounded-lg text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                <Download className="w-4 h-4" />
              </button>
              <button
                onClick={() => setDarkMode(!darkMode)}
                title={darkMode ? 'Mudar para tema claro' : 'Mudar para tema escuro'}
                className="p-2.5 rounded-lg text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors mr-1"
              >
                {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>

              <button
                onClick={openNewGameModal}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-zinc-200 text-white dark:text-zinc-900 shadow-sm transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Novo Jogo</span>
              </button>
            </div>
          </div>
        </header>

        {/* Conteúdo Principal */}
        <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
          {/* Resumo no Topo (Contadores) */}
          <section className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            <button
              onClick={() => setStatusFilter('Todos')}
              className={`text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                statusFilter === 'Todos'
                  ? 'bg-white dark:bg-zinc-900 border-zinc-400 dark:border-zinc-600 shadow-sm'
                  : 'bg-white/60 dark:bg-zinc-900/50 border-zinc-200/80 dark:border-zinc-800/80 hover:bg-white dark:hover:bg-zinc-900'
              }`}
            >
              <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400 block">
                Total na Lista
              </span>
              <span className="text-2xl font-bold mt-1 block">{stats.total}</span>
            </button>

            <button
              onClick={() => setStatusFilter(statusFilter === 'Jogando' ? 'Todos' : 'Jogando')}
              className={`text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                statusFilter === 'Jogando'
                  ? 'bg-blue-50/70 dark:bg-blue-950/30 border-blue-400 dark:border-blue-700 shadow-sm'
                  : 'bg-white/60 dark:bg-zinc-900/50 border-zinc-200/80 dark:border-zinc-800/80 hover:bg-white dark:hover:bg-zinc-900'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-blue-600 dark:text-blue-400">
                  Jogando
                </span>
                <Play className="w-3.5 h-3.5 text-blue-500" />
              </div>
              <span className="text-2xl font-bold mt-1 block">{stats.jogando}</span>
            </button>

            <button
              onClick={() => setStatusFilter(statusFilter === 'Zerado' ? 'Todos' : 'Zerado')}
              className={`text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                statusFilter === 'Zerado'
                  ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-400 dark:border-emerald-700 shadow-sm'
                  : 'bg-white/60 dark:bg-zinc-900/50 border-zinc-200/80 dark:border-zinc-800/80 hover:bg-white dark:hover:bg-zinc-900'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                  Zerados
                </span>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
              </div>
              <span className="text-2xl font-bold mt-1 block">{stats.zerado}</span>
            </button>

            <button
              onClick={() => setStatusFilter(statusFilter === 'Platinado' ? 'Todos' : 'Platinado')}
              className={`text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                statusFilter === 'Platinado'
                  ? 'bg-purple-50/70 dark:bg-purple-950/30 border-purple-400 dark:border-purple-700 shadow-sm'
                  : 'bg-white/60 dark:bg-zinc-900/50 border-zinc-200/80 dark:border-zinc-800/80 hover:bg-white dark:hover:bg-zinc-900'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-purple-600 dark:text-purple-400">
                  Platinados
                </span>
                <Trophy className="w-3.5 h-3.5 text-purple-500" />
              </div>
              <span className="text-2xl font-bold mt-1 block">{stats.platinado}</span>
            </button>
          </section>

          {/* Barra de Busca e Filtros */}
          <section className="bg-white dark:bg-zinc-900 p-4 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 shadow-xs space-y-3">
            <div className="flex flex-col sm:flex-row gap-3">
              {/* Campo de Busca */}
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar jogo por nome ou anotação..."
                  className="w-full pl-10 pr-9 py-2.5 text-sm rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-600 transition-all"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Filtro por Console */}
              <div className="flex items-center gap-2 sm:w-48">
                <Filter className="w-4 h-4 text-zinc-400 shrink-0 hidden sm:block" />
                <select
                  value={consoleFilter}
                  onChange={(e) => setConsoleFilter(e.target.value)}
                  aria-label="Filtrar por console"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-600 cursor-pointer"
                >
                  {availableConsoles.map((c) => (
                    <option key={c} value={c}>
                      {c === 'Todos' ? 'Todos os Consoles' : c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Abas de Status */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
              {['Todos', 'Esperando', 'Jogando', 'Zerado', 'Platinado'].map((st) => {
                const isActive = statusFilter === st;
                return (
                  <button
                    key={st}
                    onClick={() => setStatusFilter(st)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
                      isActive
                        ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                        : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                    }`}
                  >
                    {st}
                    {st === 'Esperando' && ` (${stats.esperando})`}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Lista de Jogos */}
          {filteredGames.length === 0 ? (
            <div className="text-center py-16 px-4 rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-800 bg-white/40 dark:bg-zinc-900/30">
              <Gamepad2 className="w-10 h-10 text-zinc-400 mx-auto mb-3 stroke-[1.5]" />
              <h3 className="text-base font-medium text-zinc-800 dark:text-zinc-200">
                Nenhum jogo encontrado
              </h3>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1 max-w-sm mx-auto">
                {games.length === 0
                  ? 'Seu catálogo está vazio. Comece adicionando os próximos jogos que você planeja jogar!'
                  : 'Tente ajustar os filtros ou limpar a busca para ver seus jogos.'}
              </p>
              {games.length === 0 ? (
                <button
                  onClick={openNewGameModal}
                  className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900"
                >
                  <Plus className="w-4 h-4" />
                  Adicionar primeiro jogo
                </button>
              ) : (
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setStatusFilter('Todos');
                    setConsoleFilter('Todos');
                  }}
                  className="mt-4 text-sm font-medium text-zinc-700 dark:text-zinc-300 underline underline-offset-4 hover:text-zinc-900"
                >
                  Limpar filtros
                </button>
              )}
            </div>
          ) : (
            <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredGames.map((game) => {
                const statusInfo = STATUS_CONFIG[game.status] || STATUS_CONFIG.Esperando;
                const isConfirmingDelete = deletingId === game.id;

                return (
                  <article
                    key={game.id}
                    className="group bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200/90 dark:border-zinc-800/90 p-5 shadow-xs hover:border-zinc-300 dark:hover:border-zinc-700 transition-all flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2.5">
                      {/* Linha Superior: Console + Seletor Rápido de Status */}
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                          {game.console}
                        </span>

                        {/* Dropdown sutil estilizado como Badge para troca rápida de Status */}
                        <div className="relative inline-flex items-center">
                          <span
                            className={`w-2 h-2 rounded-full absolute left-2.5 pointer-events-none ${statusInfo.dot}`}
                          />
                          <select
                            value={game.status}
                            onChange={(e) => handleQuickStatusChange(game.id, e.target.value)}
                            aria-label={`Alterar status de ${game.title}`}
                            className={`pl-6 pr-6 py-1 rounded-full text-xs font-medium border appearance-none cursor-pointer transition-colors focus:outline-none ${statusInfo.badgeLight} ${statusInfo.badgeDark}`}
                          >
                            {Object.keys(STATUS_CONFIG).map((stKey) => (
                              <option
                                key={stKey}
                                value={stKey}
                                className="bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100"
                              >
                                {stKey}
                              </option>
                            ))}
                          </select>
                          <svg
                            className="w-3 h-3 absolute right-2 pointer-events-none opacity-60"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M19 9l-7 7-7-7"
                            />
                          </svg>
                        </div>
                      </div>

                      {/* Título do Jogo */}
                      <h2 className="text-base sm:text-lg font-semibold leading-snug text-zinc-900 dark:text-zinc-100 break-words">
                        {game.title}
                      </h2>

                      {/* Nota opcional */}
                      {game.notes && (
                        <div className="flex items-start gap-2 text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 bg-zinc-50 dark:bg-zinc-950/60 p-2.5 rounded-xl border border-zinc-100 dark:border-zinc-800/60">
                          <StickyNote className="w-3.5 h-3.5 mt-0.5 shrink-0 text-zinc-400" />
                          <p className="leading-relaxed break-words">{game.notes}</p>
                        </div>
                      )}
                    </div>

                    {/* Rodapé do Card: Editar / Remover */}
                    <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-end gap-2">
                      {isConfirmingDelete ? (
                        <div className="flex items-center gap-2 w-full justify-between bg-red-50 dark:bg-red-950/30 px-3 py-1.5 rounded-xl border border-red-200 dark:border-red-900/50">
                          <span className="text-xs font-medium text-red-700 dark:text-red-300">
                            Excluir este jogo?
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => setDeletingId(null)}
                              className="px-2.5 py-1 text-xs font-medium rounded-lg bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 cursor-pointer"
                            >
                              Cancelar
                            </button>
                            <button
                              onClick={() => handleDeleteGame(game.id)}
                              className="px-2.5 py-1 text-xs font-medium rounded-lg bg-red-600 hover:bg-red-700 text-white cursor-pointer"
                            >
                              Confirmar
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <button
                            onClick={() => openEditGameModal(game)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Editar</span>
                          </button>
                          <button
                            onClick={() => setDeletingId(game.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Remover</span>
                          </button>
                        </>
                      )}
                    </div>
                  </article>
                );
              })}
            </section>
          )}
        </main>

        {/* Rodapé Discreto */}
        <footer className="max-w-5xl mx-auto px-4 sm:px-6 py-8 text-center text-xs text-zinc-400 dark:text-zinc-600">
          Salvo automaticamente no seu navegador • Use Exportar/Importar no topo para fazer backup
        </footer>

        {/* Modal Limpo de Adicionar / Editar Jogo */}
        {isModalOpen && (
          <div
            className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
            onClick={() => setIsModalOpen(false)}
          >
            <div
              className="w-full max-w-md bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-100 dark:border-zinc-800">
                <h2 className="text-base font-semibold">
                  {editingGame ? 'Editar Jogo' : 'Adicionar Jogo'}
                </h2>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSaveGame} className="p-6 space-y-4">
                {formError && (
                  <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs text-red-600 dark:text-red-300">
                    {formError}
                  </div>
                )}

                {/* Título */}
                <div>
                  <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                    Título do Jogo *
                  </label>
                  <input
                    type="text"
                    autoFocus
                    value={formData.title}
                    onChange={(e) => {
                      setFormData({ ...formData, title: e.target.value });
                      if (formError) setFormError('');
                    }}
                    placeholder="Ex: Chrono Trigger, GTA VI..."
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-600"
                  />
                </div>

                {/* Console e Status lado a lado */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                      Console / Plataforma
                    </label>
                    <select
                      value={formData.console}
                      onChange={(e) => setFormData({ ...formData, console: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-600"
                    >
                      {CONSOLES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                      Status
                    </label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-600"
                    >
                      {Object.keys(STATUS_CONFIG).map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Nota Rápida Opcional */}
                <div>
                  <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
                    Nota rápida <span className="text-zinc-400 font-normal">(opcional)</span>
                  </label>
                  <textarea
                    rows={3}
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    placeholder="Ex: Disponível no Game Pass, indicado por um amigo..."
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-600 resize-none"
                  />
                </div>

                {/* Botões do Modal */}
                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl text-sm font-medium bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-zinc-200 text-white dark:text-zinc-900 shadow-sm transition-colors cursor-pointer"
                  >
                    {editingGame ? 'Salvar Alterações' : 'Adicionar Jogo'}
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
