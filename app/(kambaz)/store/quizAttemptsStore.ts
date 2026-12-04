"use client";

import { create } from "zustand";
import type { Question } from "./questionsStore";
import { apiRequest } from "../api";

export type AttemptQuestionResult = {
  question: Omit<Question, "choices" | "correctTrueFalse" | "possibleAnswers">;
  choices: { _id: string; text: string }[];
  correctAnswer: string;
  submittedAnswer: string;
  correct: boolean | null;
};

export type QuizAttempt = {
  _id: string;
  quizId: string;
  userId: string;
  answers: Record<string, string>;
  score: number;
  pointsPossible: number;
  submittedAt: string;
  questionResults: AttemptQuestionResult[];
};

type QuizAttemptsStore = {
  attempts: QuizAttempt[];
  loadAttempts: (attempts: QuizAttempt[]) => void;
  submitAttempt: (
    quizId: string,
    answers: Record<string, string>,
    accessCode: string,
  ) => Promise<QuizAttempt>;
  deleteAttemptsForQuiz: (quizId: string) => void;
  attemptsFor: (quizId: string, userId: string) => QuizAttempt[];
};

export const useQuizAttemptsStore = create<QuizAttemptsStore>((set, get) => ({
  attempts: [],
  loadAttempts: (attempts) => set({ attempts }),
  submitAttempt: async (quizId, answers, accessCode) => {
    const attempt = await apiRequest<QuizAttempt>(
      `/api/quizzes/${quizId}/attempts`,
      {
        method: "POST",
        body: JSON.stringify({ answers, accessCode }),
      },
    );
    set((state) => ({ attempts: [...state.attempts, attempt] }));
    return attempt;
  },
  deleteAttemptsForQuiz: (quizId) =>
    set((state) => ({
      attempts: state.attempts.filter((attempt) => attempt.quizId !== quizId),
    })),
  attemptsFor: (quizId, userId) =>
    get().attempts.filter(
      (attempt) => attempt.quizId === quizId && attempt.userId === userId,
    ),
}));
