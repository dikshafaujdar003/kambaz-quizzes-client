"use client";

// OWNER: Person A
// Same pattern as assignmentsStore. In A5/A6 the bodies of these functions become
// API calls, but the screens that use them stay the same.
import { create } from "zustand";
import quizzesJson from "../database/quizzes.json";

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
  timeLimit: number; // minutes
  multipleAttempts: boolean;
  howManyAttempts: number;
  showCorrectAnswers: string;
  accessCode: string;
  oneQuestionAtATime: boolean;
  webcamRequired: boolean;
  lockQuestionsAfterAnswering: boolean;
  dueDate: string; // "YYYY-MM-DDTHH:mm" (what <input type="datetime-local"> uses)
  availableDate: string;
  untilDate: string;
  published: boolean;
};

// Defaults come straight from the requirements doc.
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
  showCorrectAnswers: "Immediately",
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
  addQuiz: (quiz: Quiz) => void;
  updateQuiz: (quiz: Quiz) => void;
  deleteQuiz: (quizId: string) => void;
  togglePublish: (quizId: string) => void;
  findQuiz: (quizId: string) => Quiz | undefined;
};

export const useQuizzesStore = create<QuizzesStore>((set, get) => ({
  quizzes: quizzesJson as Quiz[],
  addQuiz: (quiz) => set((state) => ({ quizzes: [...state.quizzes, quiz] })),
  updateQuiz: (quiz) =>
    set((state) => ({
      quizzes: state.quizzes.map((q) => (q._id === quiz._id ? quiz : q)),
    })),
  deleteQuiz: (quizId) =>
    set((state) => ({ quizzes: state.quizzes.filter((q) => q._id !== quizId) })),
  togglePublish: (quizId) =>
    set((state) => ({
      quizzes: state.quizzes.map((q) =>
        q._id === quizId ? { ...q, published: !q.published } : q,
      ),
    })),
  findQuiz: (quizId) => get().quizzes.find((q) => q._id === quizId),
}));
