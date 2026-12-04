"use client";

import { create } from "zustand";
import { apiRequest } from "../api";

export type Enrollment = {
  _id: string;
  user: string;
  course: string;
};

type EnrollmentsStore = {
  enrollments: Enrollment[];
  loadEnrollments: (enrollments: Enrollment[]) => void;
  enroll: (userId: string, courseId: string) => Promise<void>;
  unenroll: (userId: string, courseId: string) => Promise<void>;
  isEnrolled: (userId: string, courseId: string) => boolean;
};

export const useEnrollmentsStore = create<EnrollmentsStore>((set, get) => ({
  enrollments: [],
  loadEnrollments: (enrollments) => set({ enrollments }),
  enroll: async (userId, courseId) => {
    await apiRequest<void>(`/api/users/current/courses/${courseId}`, {
      method: "POST",
    });
    set((state) =>
      state.enrollments.some((e) => e.user === userId && e.course === courseId)
        ? state
        : {
            enrollments: [
              ...state.enrollments,
              { _id: crypto.randomUUID(), user: userId, course: courseId },
            ],
          },
    );
    window.dispatchEvent(new Event("kambaz-enrollments-updated"));
  },
  unenroll: async (userId, courseId) => {
    await apiRequest<void>(`/api/users/current/courses/${courseId}`, {
      method: "DELETE",
    });
    set((state) => ({
      enrollments: state.enrollments.filter(
        (e) => !(e.user === userId && e.course === courseId),
      ),
    }));
    window.dispatchEvent(new Event("kambaz-enrollments-updated"));
  },
  isEnrolled: (userId, courseId) =>
    get().enrollments.some((e) => e.user === userId && e.course === courseId),
}));
