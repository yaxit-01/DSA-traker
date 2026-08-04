import { type ProblemPayload } from '../api/problemApi';
import { ArrowUpRight, Trash2, Edit3 } from 'lucide-react';

interface ProblemCardProps {
  problem: any;
  onEdit: (problem: any) => void;
  onDelete: (id: string) => void;
}

const ProblemCard = ({ problem, onEdit, onDelete }: ProblemCardProps) => {
  return (
    <div className="rounded-3xl border border-slate-800 bg-slate-950/80 p-5 shadow-lg shadow-slate-950/10">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-sky-300">{problem.platform}</p>
          <h3 className="mt-2 text-xl font-semibold text-white">{problem.title}</h3>
        </div>
        <div className="flex items-center gap-2 text-slate-400">
          <button className="rounded-xl p-2 hover:bg-slate-800" onClick={() => onEdit(problem)}>
            <Edit3 size={18} />
          </button>
          <button className="rounded-xl p-2 hover:bg-slate-800" onClick={() => onDelete(problem._id)}>
            <Trash2 size={18} />
          </button>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2 text-sm text-slate-400">
        <span className="rounded-full border border-slate-700 px-3 py-1">{problem.difficulty}</span>
        <span className="rounded-full border border-slate-700 px-3 py-1">{problem.status}</span>
        {problem.tags.map((tag: string) => (
          <span key={tag} className="rounded-full border border-slate-700 px-3 py-1">{tag}</span>
        ))}
      </div>
      <p className="mt-4 text-sm leading-6 text-slate-400">Next revision: {problem.nextRevisionDate ? new Date(problem.nextRevisionDate).toLocaleDateString() : '—'}</p>
      <a
        className="mt-5 inline-flex items-center gap-2 text-sky-400 hover:text-sky-300"
        href={problem.url}
        target="_blank"
        rel="noreferrer"
      >
        Open problem
        <ArrowUpRight size={16} />
      </a>
    </div>
  );
};

export default ProblemCard;
