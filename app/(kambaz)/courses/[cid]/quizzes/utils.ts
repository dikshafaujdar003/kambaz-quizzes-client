"use client";

import { useAccountContext } from "../../../account/AccountContext";
import type { Quiz } from "../../../store/quizzesStore";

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

export const availability = (quiz: Quiz, now = new Date()) => {
  if (quiz.availableDate && now < new Date(quiz.availableDate))
    return `Not available until ${formatDate(quiz.availableDate)}`;
  if (quiz.untilDate && now > new Date(quiz.untilDate)) return "Closed";
  return "Available";
};
