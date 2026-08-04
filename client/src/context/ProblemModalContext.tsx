import { createContext, useContext, useState } from 'react';

interface ProblemModalContextValue {
  isOpen: boolean;
  selectedProblem: any | null;
  openModal: (problem?: any) => void;
  closeModal: () => void;
  refreshProblems: () => Promise<void>;
  setRefreshProblems: (callback: () => Promise<void>) => void;
}

const ProblemModalContext = createContext<ProblemModalContextValue | undefined>(undefined);

export const ProblemModalProvider = ({ children }: { children: React.ReactNode }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedProblem, setSelectedProblem] = useState<any | null>(null);
  const [refreshProblemsCallback, setRefreshProblemsCallback] = useState<() => Promise<void>>(() => async () => {});

  const openModal = (problem?: any) => {
    setSelectedProblem(problem || null);
    setIsOpen(true);
  };

  const closeModal = () => {
    setSelectedProblem(null);
    setIsOpen(false);
  };

  return (
    <ProblemModalContext.Provider
      value={{
        isOpen,
        selectedProblem,
        openModal,
        closeModal,
        refreshProblems: refreshProblemsCallback,
        setRefreshProblems: setRefreshProblemsCallback,
      }}
    >
      {children}
    </ProblemModalContext.Provider>
  );
};

export const useProblemModal = () => {
  const context = useContext(ProblemModalContext);
  if (!context) {
    throw new Error('useProblemModal must be used inside ProblemModalProvider');
  }
  return context;
};
