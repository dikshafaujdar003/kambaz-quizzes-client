"use client";

import { create } from "zustand";
import { apiRequest } from "../api";

export type QuestionType = "MULTIPLE_CHOICE" | "TRUE_FALSE" | "FILL_IN_BLANK";

export type Choice = { _id: string; text: string; correct: boolean };

export type Question = {
  _id: string;
  quiz: string;
  type: QuestionType;
  title: string;
  points: number;
  question: string;
  choices: Choice[];
  correctTrueFalse: boolean;
  possibleAnswers: string[];
};

export const newQuestion = (quizId: string): Question => ({
  _id: crypto.randomUUID(),
  quiz: quizId,
  type: "MULTIPLE_CHOICE",
  title: "New Question",
  points: 1,
  question: "",
  choices: [
    { _id: crypto.randomUUID(), text: "", correct: true },
    { _id: crypto.randomUUID(), text: "", correct: false },
  ],
  correctTrueFalse: true,
  possibleAnswers: [""],
});

type QuestionsStore = {
  questions: Question[];
  loadQuestions: (questions: Question[]) => void;
  addQuestion: (question: Question) => Promise<Question>;
  updateQuestion: (question: Question) => Promise<Question>;
  deleteQuestion: (questionId: string) => Promise<void>;
  deleteQuestionsForQuiz: (quizId: string) => void;
};

export const useQuestionsStore = create<QuestionsStore>((set) => ({
  questions: [],
  loadQuestions: (questions) => set({ questions }),
  addQuestion: async (question) => {
    const saved = await apiRequest<Question>(
      `/api/quizzes/${question.quiz}/questions`,
      { method: "POST", body: JSON.stringify(question) },
    );
    set((state) => ({ questions: [...state.questions, saved] }));
    return saved;
  },
  updateQuestion: async (question) => {
    const saved = await apiRequest<Question>(`/api/questions/${question._id}`, {
      method: "PUT",
      body: JSON.stringify(question),
    });
    set((state) => ({
      questions: state.questions.map((current) =>
        current._id === saved._id ? saved : current,
      ),
    }));
    return saved;
  },
  deleteQuestion: async (questionId) => {
    await apiRequest<void>(`/api/questions/${questionId}`, { method: "DELETE" });
    set((state) => ({
      questions: state.questions.filter((question) => question._id !== questionId),
    }));
  },
  deleteQuestionsForQuiz: (quizId) =>
    set((state) => ({
      questions: state.questions.filter((q) => q.quiz !== quizId),
    })),
}));

export const quizPoints = (questions: Question[], quizId: string) =>
  questions
    .filter((q) => q.quiz === quizId)
    .reduce((sum, q) => sum + Number(q.points || 0), 0);

export const quizQuestionCount = (questions: Question[], quizId: string) =>
  questions.filter((q) => q.quiz === quizId).length;
