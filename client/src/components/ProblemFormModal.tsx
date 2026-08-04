import { useEffect, useMemo, useState } from 'react';
import { createProblem, updateProblem } from '../api/problemApi';
import { useProblemModal } from '../context/ProblemModalContext';

const languageOptions = ['JavaScript', 'Java', 'Python', 'C++', 'C', 'Other'];
const platformOptions = ['LeetCode', 'GFG', 'CodeStudio', 'Codeforces', 'HackerRank', 'Other'];
const difficultyOptions = ['Easy', 'Medium', 'Hard'];
const statusOptions = ['Unsolved', 'In Progress', 'Solved', 'Needs Revision'];

const initialState = {
  title: '',
  platform: platformOptions[0],
  url: '',
  tags: [''],
  difficulty: difficultyOptions[0],
  status: statusOptions[0],
  snippet: { language: languageOptions[0], code: '' },
  complexity: { time: '', space: '' },
  nextRevisionDate: '',
};

const ProblemFormModal = () => {
  const { isOpen, closeModal, selectedProblem, refreshProblems } = useProblemModal();
  const [formState, setFormState] = useState(initialState);
  const [error, setError] = useState('');

  useEffect(() => {
    if (selectedProblem) {
      setFormState({
        title: selectedProblem.title,
        platform: selectedProblem.platform,
        url: selectedProblem.url,
        tags: selectedProblem.tags.length ? selectedProblem.tags : [''],
        difficulty: selectedProblem.difficulty,
        status: selectedProblem.status,
        snippet: selectedProblem.snippet || { language: languageOptions[0], code: '' },
        complexity: selectedProblem.complexity || { time: '', space: '' },
        nextRevisionDate: selectedProblem.nextRevisionDate ? selectedProblem.nextRevisionDate.slice(0, 10) : '',
      });
    } else {
      setFormState(initialState);
    }
  }, [selectedProblem]);

  const tagsInput = useMemo(() => formState.tags.join(', '), [formState.tags]);

  const handleChange = (field: string, value: string) => {
    setFormState((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');

    if (!formState.title || !formState.url) {
      setError('Title and URL are required.');
      return;
    }

    const payload = {
      ...formState,
      tags: tagsInput.split(',').map((tag) => tag.trim()).filter(Boolean),
      nextRevisionDate: formState.nextRevisionDate || null,
    };

    try {
      if (selectedProblem) {
        await updateProblem(selectedProblem._id, payload);
      } else {
        await createProblem(payload as any);
      }
      await refreshProblems();
      closeModal();
    } catch (err) {
      setError('Unable to save problem. Please try again.');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 p-4 backdrop-blur-sm">
      <div className="mx-auto h-full max-w-3xl overflow-y-auto rounded-3xl border border-slate-800 bg-slate-950 p-6 shadow-2xl shadow-slate-950/40">
        <div className="flex items-center justify-between gap-4 pb-4">
          <h2 className="text-2xl font-semibold text-white">{selectedProblem ? 'Edit problem' : 'Add new problem'}</h2>
          <button onClick={closeModal} className="rounded-full border border-slate-700 px-3 py-2 text-slate-300 hover:bg-slate-900">Close</button>
        </div>
        <form className="space-y-5" onSubmit={handleSubmit}>
          {error && <div className="rounded-2xl bg-red-500/10 px-4 py-3 text-sm text-red-200">{error}</div>}
          <div className="grid gap-4 md:grid-cols-2">
            <label className="block">
              <span className="text-sm text-slate-300">Title</span>
              <input value={formState.title} onChange={(e) => handleChange('title', e.target.value)} className="mt-2 w-full px-4 py-3" required />
            </label>
            <label className="block">
              <span className="text-sm text-slate-300">Platform</span>
              <select value={formState.platform} onChange={(e) => handleChange('platform', e.target.value)} className="mt-2 w-full px-4 py-3">
                {platformOptions.map((option) => <option key={option} value={option}>{option}</option>)}
              </select>
            </label>
          </div>
          <label className="block">
            <span className="text-sm text-slate-300">Problem URL</span>
            <input value={formState.url} onChange={(e) => handleChange('url', e.target.value)} className="mt-2 w-full px-4 py-3" required />
          </label>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="block">
              <span className="text-sm text-slate-300">Difficulty</span>
              <select value={formState.difficulty} onChange={(e) => handleChange('difficulty', e.target.value)} className="mt-2 w-full px-4 py-3">
                {difficultyOptions.map((option) => <option key={option} value={option}>{option}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="text-sm text-slate-300">Status</span>
              <select value={formState.status} onChange={(e) => handleChange('status', e.target.value)} className="mt-2 w-full px-4 py-3">
                {statusOptions.map((option) => <option key={option} value={option}>{option}</option>)}
              </select>
            </label>
          </div>
          <label className="block">
            <span className="text-sm text-slate-300">Tags (comma separated)</span>
            <input value={tagsInput} onChange={(e) => setFormState((prev) => ({ ...prev, tags: [e.target.value] }))} className="mt-2 w-full px-4 py-3" />
          </label>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="block">
              <span className="text-sm text-slate-300">Revision date</span>
              <input type="date" value={formState.nextRevisionDate} onChange={(e) => handleChange('nextRevisionDate', e.target.value)} className="mt-2 w-full px-4 py-3" />
            </label>
            <label className="block">
              <span className="text-sm text-slate-300">Language</span>
              <select value={formState.snippet.language} onChange={(e) => setFormState((prev) => ({ ...prev, snippet: { ...prev.snippet, language: e.target.value } }))} className="mt-2 w-full px-4 py-3">
                {languageOptions.map((option) => <option key={option} value={option}>{option}</option>)}
              </select>
            </label>
          </div>
          <label className="block">
            <span className="text-sm text-slate-300">Code snippet</span>
            <textarea value={formState.snippet.code} onChange={(e) => setFormState((prev) => ({ ...prev, snippet: { ...prev.snippet, code: e.target.value } }))} rows={6} className="mt-2 w-full px-4 py-3 font-mono text-sm" />
          </label>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="block">
              <span className="text-sm text-slate-300">Time complexity</span>
              <input value={formState.complexity.time} onChange={(e) => setFormState((prev) => ({ ...prev, complexity: { ...prev.complexity, time: e.target.value } }))} className="mt-2 w-full px-4 py-3" />
            </label>
            <label className="block">
              <span className="text-sm text-slate-300">Space complexity</span>
              <input value={formState.complexity.space} onChange={(e) => setFormState((prev) => ({ ...prev, complexity: { ...prev.complexity, space: e.target.value } }))} className="mt-2 w-full px-4 py-3" />
            </label>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
            <button type="button" onClick={closeModal} className="rounded-2xl border border-slate-700 px-5 py-3 text-slate-300 hover:bg-slate-900">
              Cancel
            </button>
            <button type="submit" className="rounded-2xl bg-sky-500 px-5 py-3 font-semibold text-slate-950 hover:bg-sky-400">
              Save problem
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProblemFormModal;
