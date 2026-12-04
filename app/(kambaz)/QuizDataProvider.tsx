"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { apiRequest } from "./api";
import { useAccountContext } from "./account/AccountContext";
import type { Question } from "./store/questionsStore";
import { useQuestionsStore } from "./store/questionsStore";
import type { QuizAttempt } from "./store/quizAttemptsStore";
import { useQuizAttemptsStore } from "./store/quizAttemptsStore";
import type { Quiz } from "./store/quizzesStore";
import { useQuizzesStore } from "./store/quizzesStore";
import type { Course } from "./store/coursesStore";
import { useCoursesStore } from "./store/coursesStore";
import type { Enrollment } from "./store/enrollmentsStore";
import { useEnrollmentsStore } from "./store/enrollmentsStore";

type QuizDataStatus = {
  ready: boolean;
  error: string | null;
};

const QuizDataContext = createContext<QuizDataStatus>({
  ready: false,
  error: null,
});

export function QuizDataProvider({ children }: { children: ReactNode }) {
  const { currentUser } = useAccountContext();
  const [status, setStatus] = useState<QuizDataStatus>({
    ready: false,
    error: null,
  });

  useEffect(() => {
    let active = true;
    if (!currentUser) {
      useQuizzesStore.getState().loadQuizzes([]);
      useQuestionsStore.getState().loadQuestions([]);
      useQuizAttemptsStore.getState().loadAttempts([]);
      useCoursesStore.getState().loadCourses([]);
      useEnrollmentsStore.getState().loadEnrollments([]);
      setStatus({ ready: true, error: null });
      return () => {
        active = false;
      };
    }

    setStatus({ ready: false, error: null });
    const refresh = async () => {
      try {
        const data = await apiRequest<{
          quizzes: Quiz[];
          questions: Question[];
          attempts: QuizAttempt[];
          courses: Course[];
          enrollments: Enrollment[];
        }>("/api/users/current/quiz-data");
        if (!active) return;
        useQuizzesStore.getState().loadQuizzes(data.quizzes);
        useQuestionsStore.getState().loadQuestions(data.questions);
        useQuizAttemptsStore.getState().loadAttempts(data.attempts);
        useCoursesStore.getState().loadCourses(data.courses);
        useEnrollmentsStore.getState().loadEnrollments(data.enrollments);
        setStatus({ ready: true, error: null });
      } catch (loadError: unknown) {
        if (active) {
          setStatus({
            ready: false,
            error:
              loadError instanceof Error
                ? loadError.message
                : "Unable to load quiz data from the server.",
          });
        }
      }
    };

    void refresh();
    window.addEventListener("kambaz-enrollments-updated", refresh);
    return () => {
      active = false;
      window.removeEventListener("kambaz-enrollments-updated", refresh);
    };
  }, [currentUser]);

  if (status.error) {
    return (
      <div role="alert" className="m-4 rounded border border-red-300 bg-red-50 p-4 text-red-800">
        Saved quiz data could not be loaded: {status.error}
      </div>
    );
  }

  if (!status.ready) {
    return <p className="p-4 text-neutral-600">Loading saved quiz data…</p>;
  }

  return (
    <QuizDataContext.Provider value={status}>
      {children}
    </QuizDataContext.Provider>
  );
}

export function useQuizDataStatus() {
  return useContext(QuizDataContext);
}
