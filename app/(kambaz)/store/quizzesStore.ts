"use client";

import { create } from "zustand";
import { apiRequest } from "../api";

export type QuizType = "Graded Quiz" | "Practice Quiz" | "Graded Survey" | "Ungraded Survey";
export type AssignmentGroup = "Quizzes" | "Exams" | "Assignments" | "Project";

export type Quiz = {
  _id: string;
  course: string;
  title: string;
  description: string;
  quizType: QuizType;
  assignmentGroup: AssignmentGroup;
  shuffleAnswers: boolean;
  timeLimit: number;
  multipleAttempts: boolean;
  howManyAttempts: number;
  showCorrectAnswers: string;
  accessCode: string;
  oneQuestionAtATime: boolean;
  webcamRequired: boolean;
  lockQuestionsAfterAnswering: boolean;
  dueDate: string;
  availableDate: string;
  untilDate: string;
  published: boolean;
  requiresAccessCode?: boolean;
};

export const newQuiz = (course: string): Quiz => ({
  _id: crypto.randomUUID(),
  course,
  title: "Unnamed Quiz",
  description: "",
  quizType: "Graded Quiz",
  assignmentGroup: "Quizzes",
  shuffleAnswers: true,
  timeLimit: 20,
  multipleAttempts: false,
  howManyAttempts: 1,
  showCorrectAnswers: "After due date",
  accessCode: "",
  oneQuestionAtATime: true,
  webcamRequired: false,
  lockQuestionsAfterAnswering: false,
  dueDate: "",
  availableDate: "",
  untilDate: "",
  published: false,
});

type QuizzesStore = {
  quizzes: Quiz[];
  loadQuizzes: (quizzes: Quiz[]) => void;
  addQuiz: (quiz: Quiz) => Promise<Quiz>;
  updateQuiz: (quiz: Quiz) => Promise<Quiz>;
  deleteQuiz: (quizId: string) => Promise<void>;
  togglePublish: (quizId: string) => Promise<void>;
  findQuiz: (quizId: string) => Quiz | undefined;
};

export const useQuizzesStore = create<QuizzesStore>((set, get) => ({
  quizzes: [],
  loadQuizzes: (quizzes) => set({ quizzes }),
  addQuiz: async (quiz) => {
    const saved = await apiRequest<Quiz>(`/api/courses/${quiz.course}/quizzes`, {
      method: "POST",
      body: JSON.stringify(quiz),
    });
    set((state) => ({ quizzes: [...state.quizzes, saved] }));
    return saved;
  },
  updateQuiz: async (quiz) => {
    const saved = await apiRequest<Quiz>(`/api/quizzes/${quiz._id}`, {
      method: "PUT",
      body: JSON.stringify(quiz),
    });
    set((state) => ({
      quizzes: state.quizzes.map((current) =>
        current._id === saved._id ? saved : current,
      ),
    }));
    return saved;
  },
  deleteQuiz: async (quizId) => {
    await apiRequest<void>(`/api/quizzes/${quizId}`, { method: "DELETE" });
    set((state) => ({
      quizzes: state.quizzes.filter((quiz) => quiz._id !== quizId),
    }));
  },
  togglePublish: async (quizId) => {
    const quiz = get().quizzes.find((entry) => entry._id === quizId);
    if (!quiz) throw new Error("Quiz not found.");
    await get().updateQuiz({ ...quiz, published: !quiz.published });
  },
  findQuiz: (quizId) => get().quizzes.find((q) => q._id === quizId),
}));
