import { useEffect, useMemo, useState } from 'react';
import { Plus, LogOut, CircleDot } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ProblemModalProvider, useProblemModal } from '../context/ProblemModalContext';
import { fetchProblems, fetchStats, deleteProblem } from '../api/problemApi';
import LoadingSpinner from '../components/LoadingSpinner';
import ProblemCard from '../components/ProblemCard';
import ProblemFormModal from '../components/ProblemFormModal';

const DashboardContent = () => {
  const { user, logout } = useAuth();
  const { openModal, setRefreshProblems } = useProblemModal();
  const [problems, setProblems] = useState<any[]>([]);
  const [stats, setStats] = useState<any>({ countsByDifficulty: [], countsByTag: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = async () => {
    try {
      setLoading(true);
      const [problemData, statData] = await Promise.all([fetchProblems(), fetchStats()]);
      setProblems(problemData);
      setStats(statData);
    } catch (err) {
      setError('Unable to load dashboard. Please refresh.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    setRefreshProblems(loadData);
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this problem?')) return;
    await deleteProblem(id);
    await loadData();
  };

  const nextRevisionCount = useMemo(() => {
    return problems.filter((problem) => problem.nextRevisionDate && new Date(problem.nextRevisionDate) <= new Date()).length;
  }, [problems]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col gap-4 rounded-3xl border border-slate-800 bg-slate-950/90 p-6 shadow-xl shadow-slate-950/40 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.25em] text-sky-300">DSA Problem Tracker</p>
            <h1 className="mt-2 text-3xl font-semibold">Welcome back, {user?.name}</h1>
            <p className="mt-2 text-slate-400">Track, revise, and measure your problem solving progress.</p>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => openModal()} className="rounded-2xl bg-sky-500 px-5 py-3 font-semibold text-slate-950 hover:bg-sky-400">
              <Plus size={18} />
              <span className="ml-2">New problem</span>
            </button>
            <button onClick={logout} className="rounded-2xl border border-slate-700 px-4 py-3 text-slate-300 hover:bg-slate-900">
              <LogOut size={18} />
            </button>
          </div>
        </div>

        <div className="grid gap-4 xl:grid-cols-4">
          <div className="rounded-3xl border border-slate-800 bg-slate-950/90 p-5">
            <p className="text-sm uppercase tracking-[0.2em] text-slate-400">Problems</p>
            <p className="mt-3 text-3xl font-semibold text-white">{problems.length}</p>
          </div>
          <div className="rounded-3xl border border-slate-800 bg-slate-950/90 p-5">
            <p className="text-sm uppercase tracking-[0.2em] text-slate-400">Due revision</p>
            <p className="mt-3 text-3xl font-semibold text-white">{nextRevisionCount}</p>
          </div>
          {stats.countsByDifficulty.map((item: any) => (
            <div key={item._id} className="rounded-3xl border border-slate-800 bg-slate-950/90 p-5">
              <p className="text-sm uppercase tracking-[0.2em] text-slate-400">{item._id}</p>
              <p className="mt-3 text-3xl font-semibold text-white">{item.count}</p>
            </div>
          ))}
        </div>

        <section className="mt-6 grid gap-6 xl:grid-cols-3">
          <div className="rounded-3xl border border-slate-800 bg-slate-950/90 p-5">
            <h2 className="text-lg font-semibold text-white">Difficulty breakdown</h2>
            <ul className="mt-4 space-y-3 text-slate-400">
              {stats.countsByDifficulty.map((item: any) => (
                <li key={item._id} className="flex items-center justify-between rounded-2xl bg-slate-900/70 px-4 py-3">
                  <span>{item._id}</span>
                  <span className="font-semibold text-white">{item.count}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-3xl border border-slate-800 bg-slate-950/90 p-5 xl:col-span-2">
            <h2 className="text-lg font-semibold text-white">Top tags</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {stats.countsByTag.map((item: any) => (
                <div key={item._id} className="rounded-2xl bg-slate-900/70 px-4 py-3 text-slate-200">
                  <div className="flex items-center justify-between gap-3">
                    <span>{item._id}</span>
                    <span className="font-semibold">{item.count}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mt-8">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-semibold">Problems</h2>
              <p className="text-slate-400">Manage your list and schedule reviews.</p>
            </div>
            <div className="rounded-3xl bg-slate-900/80 px-4 py-3 text-slate-400">
              <CircleDot className="inline-block align-middle" size={16} />
              <span className="ml-2">Keep your status up to date</span>
            </div>
          </div>

          {loading ? (
            <LoadingSpinner />
          ) : (
            <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {problems.map((problem) => (
                <ProblemCard key={problem._id} problem={problem} onEdit={openModal} onDelete={handleDelete} />
              ))}
            </div>
          )}

          {error && <p className="mt-5 text-red-300">{error}</p>}
        </section>
      </div>
    </div>
  );
};

const DashboardPage = () => (
  <ProblemModalProvider>
    <DashboardContent />
    <ProblemFormModal />
  </ProblemModalProvider>
);

export default DashboardPage;
