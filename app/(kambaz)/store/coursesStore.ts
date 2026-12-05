"use client";

import { create } from "zustand";
import { apiRequest } from "../api";

export type Course = {
  _id: string;
  name: string;
  number: string;
  startDate: string;
  endDate: string;
  department: string;
  credits: number;
  description: string;
  image: string;
  term: string;
};

const emptyCourse: Course = {
  _id: "0",
  name: "New Course",
  number: "New Number",
  startDate: "2023-09-10",
  endDate: "2023-12-15",
  department: "D123",
  credits: 4,
  description: "New Description",
  image: "/images/reactjs.jpg",
  term: "Fall 2026",
};

type CoursesStore = {
  courses: Course[];
  loadCourses: (courses: Course[]) => void;
  addCourse: (course: Course) => Promise<Course>;
  deleteCourse: (courseId: string) => Promise<void>;
  updateCourse: (course: Course) => Promise<Course>;
};

export const useCoursesStore = create<CoursesStore>((set) => ({
  courses: [],
  loadCourses: (courses) => set({ courses }),
  addCourse: async (course) => {
    const saved = await apiRequest<Course>("/api/courses", {
      method: "POST",
      body: JSON.stringify(course),
    });
    set((state) => ({ courses: [...state.courses, saved] }));
    return saved;
  },
  deleteCourse: async (courseId) => {
    await apiRequest<void>(`/api/courses/${courseId}`, { method: "DELETE" });
    set((state) => ({
      courses: state.courses.filter((course) => course._id !== courseId),
    }));
  },
  updateCourse: async (course) => {
    const saved = await apiRequest<Course>(`/api/courses/${course._id}`, {
      method: "PUT",
      body: JSON.stringify(course),
    });
    set((state) => ({
      courses: state.courses.map((current) =>
        current._id === saved._id ? saved : current,
      ),
    }));
    return saved;
  },
}));

export { emptyCourse };
