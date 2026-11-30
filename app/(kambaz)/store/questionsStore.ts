"use client";

// OWNER: Person B
import { create } from "zustand";
import questionsJson from "../database/questions.json";

export type QuestionType = "MULTIPLE_CHOICE" | "TRUE_FALSE" | "FILL_IN_BLANK";

export type Choice = { _id: string; text: string; correct: boolean };

export type Question = {
  _id: string;
  quiz: string; // _id of the quiz this question belongs to
  type: QuestionType;
  title: string;
  points: number;
  question: string; // question text (swap the textarea for a WYSIWYG editor later)
  choices: Choice[]; // MULTIPLE_CHOICE only
  correctTrueFalse: boolean; // TRUE_FALSE only
  possibleAnswers: string[]; // FILL_IN_BLANK only (compare case-insensitively)
};

export const newQuestion = (quizId: string): Question => ({
  _id: crypto.randomUUID(),
  quiz: quizId,
  type: "MULTIPLE_CHOICE", // default type per the requirements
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
  addQuestion: (question: Question) => void;
  updateQuestion: (question: Question) => void;
  deleteQuestion: (questionId: string) => void;
};

export const useQuestionsStore = create<QuestionsStore>((set) => ({
  questions: questionsJson as Question[],
  addQuestion: (question) =>
    set((state) => ({ questions: [...state.questions, question] })),
  updateQuestion: (question) =>
    set((state) => ({
      questions: state.questions.map((q) => (q._id === question._id ? question : q)),
    })),
  deleteQuestion: (questionId) =>
    set((state) => ({
      questions: state.questions.filter((q) => q._id !== questionId),
    })),
}));

// Quiz points = sum of its questions' points (used on A's and B's screens).
export const quizPoints = (questions: Question[], quizId: string) =>
  questions
    .filter((q) => q.quiz === quizId)
    .reduce((sum, q) => sum + Number(q.points || 0), 0);

export const quizQuestionCount = (questions: Question[], quizId: string) =>
  questions.filter((q) => q.quiz === quizId).length;
