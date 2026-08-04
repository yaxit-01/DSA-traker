import axiosClient from './axiosClient';

export interface ProblemPayload {
  title: string;
  platform: string;
  url: string;
  tags: string[];
  difficulty: string;
  status: string;
  snippet: { language: string; code: string };
  complexity: { time: string; space: string };
  nextRevisionDate: string | null;
}

export const fetchProblems = async () => {
  const { data } = await axiosClient.get('/api/problems');
  return data;
};

export const fetchStats = async () => {
  const { data } = await axiosClient.get('/api/problems/stats');
  return data;
};

export const createProblem = async (payload: ProblemPayload) => {
  const { data } = await axiosClient.post('/api/problems', payload);
  return data;
};

export const updateProblem = async (id: string, payload: ProblemPayload) => {
  const { data } = await axiosClient.put(`/api/problems/${id}`, payload);
  return data;
};

export const deleteProblem = async (id: string) => {
  const { data } = await axiosClient.delete(`/api/problems/${id}`);
  return data;
};
