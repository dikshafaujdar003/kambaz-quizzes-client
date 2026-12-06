"use client";

import "@/app/labs/lab2/tailwind/utilities.css";
import { useEffect, useState } from "react";
import CourseCard from "./CourseCard";
import {
  emptyCourse,
  useCoursesStore,
  type Course,
} from "../store/coursesStore";
import { useAccountContext } from "../account/AccountContext";
import { useEnrollmentsStore } from "../store/enrollmentsStore";
import { apiRequest } from "../api";
import { useIsFaculty } from "../courses/[cid]/quizzes/utils";

export default function Dashboard() {
  const courses = useCoursesStore((state) => state.courses);
  const addCourse = useCoursesStore((state) => state.addCourse);
  const updateCourse = useCoursesStore((state) => state.updateCourse);
  const [course, setCourse] = useState<Course>(emptyCourse);
  const [error, setError] = useState("");
  const { currentUser } = useAccountContext();
  const enrollments = useEnrollmentsStore((state) => state.enrollments);
  const enroll = useEnrollmentsStore((state) => state.enroll);
  const unenroll = useEnrollmentsStore((state) => state.unenroll);
  const [showAllCourses, setShowAllCourses] = useState(false);
  const [allCourses, setAllCourses] = useState<Course[]>([]);
  const isFaculty = useIsFaculty();
  useEffect(() => {
    if (!showAllCourses || !currentUser) return;
    let active = true;
    apiRequest<Course[]>("/api/courses")
      .then((list) => {
        if (active) setAllCourses(list);
      })
      .catch(() => {
        if (active) setError("Unable to load all courses.");
      });
    return () => {
      active = false;
    };
  }, [showAllCourses, currentUser, enrollments]);
  const isEnrolled = (courseId: string) =>
    !!currentUser &&
    enrollments.some(
      (enrollment) =>
        enrollment.user === currentUser._id && enrollment.course === courseId,
    );
  const visibleCourses = !currentUser
    ? courses
    : showAllCourses
      ? allCourses
      : courses.filter((c) => isEnrolled(c._id));
  const input =
    "mb-2 block w-full max-w-xl rounded border border-neutral-300 px-3 py-1.5";
  const saveCourse = async (operation: "add" | "update") => {
    try {
      if (operation === "add") await addCourse(course);
      else await updateCourse(course);
      setError("");
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : "Unable to save course.",
      );
    }
  };
  const toggleEnrollment = async (courseId: string) => {
    if (!currentUser) return;
    try {
      if (isEnrolled(courseId)) await unenroll(currentUser._id, courseId);
      else await enroll(currentUser._id, courseId);
      setError("");
    } catch (enrollmentError) {
      setError(
        enrollmentError instanceof Error
          ? enrollmentError.message
          : "Unable to update enrollment.",
      );
    }
  };

  return (
    <div id="wd-dashboard">
      <h1 id="wd-dashboard-title" className="flex items-center justify-between">
        Dashboard
        {currentUser && (
          <button
            type="button"
            id="wd-enrollments-toggle"
            className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
            onClick={() => setShowAllCourses(!showAllCourses)}
          >
            Enrollments
          </button>
        )}
      </h1>
      {error && <p role="alert" className="my-2 text-sm text-red-700">{error}</p>}
      <hr />
      {isFaculty && (
      <>
      <h5 className="flex flex-wrap items-center gap-2">
        New Course
        <button
          type="button"
          className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
          id="wd-add-new-course-click"
          onClick={() => void saveCourse("add")}
        >
          Add
        </button>
        <button
          type="button"
          className="rounded bg-yellow-400 px-3 py-1.5 text-sm font-medium"
          id="wd-update-course-click"
          onClick={() => void saveCourse("update")}
        >
          Update
        </button>
      </h5>
      <input
        className={`mt-2 ${input}`}
        value={course.name}
        onChange={(e) => setCourse({ ...course, name: e.target.value })}
        id="wd-course-name"
      />
      <textarea
        className={`mb-3 ${input}`}
        rows={3}
        value={course.description}
        onChange={(e) =>
          setCourse({ ...course, description: e.target.value })
        }
        id="wd-course-description"
      />
      <input
        className={input}
        value={course.number}
        onChange={(e) => setCourse({ ...course, number: e.target.value })}
        id="wd-course-number"
        placeholder="Course number"
      />
      <input
        type="date"
        className={`mb-3 ${input}`}
        value={course.startDate}
        onChange={(e) => setCourse({ ...course, startDate: e.target.value })}
        id="wd-course-start-date"
      />
      </>
      )}
      <hr />
      <h2 id="wd-dashboard-published">
        Published Courses ({visibleCourses.length})
      </h2>
      <hr />
      <div
        id="wd-dashboard-courses"
        className="grid grid-cols-1 gap-8 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
      >
        {visibleCourses.map((c) => (
          <CourseCard
            key={c._id}
            course={c}
            onEdit={() => setCourse(c)}
            enrolled={isEnrolled(c._id)}
            onToggleEnrollment={
              currentUser
                ? () => void toggleEnrollment(c._id)
                : undefined
            }
          />
        ))}
      </div>
    </div>
  );
}
