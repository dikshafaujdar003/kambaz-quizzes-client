"use client";

// SHARED helpers for the quiz screens
import { useAccountContext } from "../../../account/AccountContext";
import type { Quiz } from "../../../store/quizzesStore";

// Faculty (and admins) can create/edit/preview quizzes; everyone else gets the student view.
// Not signed in = student view. Sign in as nick_fury / fury123 (FACULTY, enrolled in CS5610) to test.
export function useIsFaculty() {
  const { currentUser } = useAccountContext();
  return currentUser?.role === "FACULTY" || currentUser?.role === "ADMIN";
}

export const formatDate = (s: string) =>
  s
    ? new Date(s).toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      })
    : "—";

// Text shown under each quiz title on the list screen.
// (The doc says "Closed if after Available Date" but means the Until date.)
export const availability = (quiz: Quiz, now = new Date()) => {
  if (quiz.availableDate && now < new Date(quiz.availableDate))
    return `Not available until ${formatDate(quiz.availableDate)}`;
  if (quiz.untilDate && now > new Date(quiz.untilDate)) return "Closed";
  return "Available";
};
