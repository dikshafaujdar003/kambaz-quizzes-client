"use client";

// OWNER: Person A — Quiz List screen (/courses/[cid]/quizzes)
import "@/app/labs/lab2/tailwind/utilities.css";
import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { FaBan, FaCheckCircle, FaEllipsisV, FaPlus, FaRocket, FaSearch } from "react-icons/fa";
import { newQuiz, useQuizzesStore, type Quiz } from "../../../store/quizzesStore";
import { quizPoints, quizQuestionCount, useQuestionsStore } from "../../../store/questionsStore";
import { availability, formatDate, useIsFaculty } from "./utils";

type SortKey = "none" | "name" | "dueDate" | "availableDate";
const sorters: Record<Exclude<SortKey, "none">, (a: Quiz, b: Quiz) => number> = {
  name: (a, b) => a.title.localeCompare(b.title),
  dueDate: (a, b) => a.dueDate.localeCompare(b.dueDate),
  availableDate: (a, b) => a.availableDate.localeCompare(b.availableDate),
};

export default function Quizzes() {
  const { cid } = useParams();
  const courseId = String(cid);
  const router = useRouter();
  const isFaculty = useIsFaculty();
  const quizzes = useQuizzesStore((s) => s.quizzes);
  const addQuiz = useQuizzesStore((s) => s.addQuiz);
  const deleteQuiz = useQuizzesStore((s) => s.deleteQuiz);
  const togglePublish = useQuizzesStore((s) => s.togglePublish);
  const questions = useQuestionsStore((s) => s.questions);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<SortKey>("none");
  const [search, setSearch] = useState("");

  // Students only see published quizzes.
  let courseQuizzes = quizzes.filter(
    (q) =>
      q.course === courseId &&
      (isFaculty || q.published) &&
      q.title.toLowerCase().includes(search.toLowerCase()),
  );
  if (sortBy !== "none") courseQuizzes = [...courseQuizzes].sort(sorters[sortBy]);

  const createQuiz = () => {
    const quiz = newQuiz(courseId);
    addQuiz(quiz);
    router.push(`/courses/${courseId}/quizzes/${quiz._id}/edit`);
  };

  return (
    <div id="wd-quizzes">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="relative">
          <FaSearch className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-neutral-500" />
          <input
            id="wd-search-quiz"
            placeholder="Search for Quiz"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="rounded border py-1.5 pr-3 pl-9 text-sm"
          />
        </div>
        <div className="flex gap-2">
          <select
            id="wd-sort-quizzes"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
            className="rounded border px-2 py-1.5 text-sm"
          >
            <option value="none">Sort by…</option>
            <option value="name">Name</option>
            <option value="dueDate">Due date</option>
            <option value="availableDate">Available date</option>
          </select>
          {isFaculty && (
            <button
              id="wd-add-quiz"
              type="button"
              onClick={createQuiz}
              className="inline-flex items-center gap-1 rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white"
            >
              <FaPlus /> Quiz
            </button>
          )}
        </div>
      </div>

      <h3 className="mb-3 rounded bg-neutral-200 p-3 text-lg">▾ Assignment Quizzes</h3>

      {courseQuizzes.length === 0 && (
        <p id="wd-quizzes-empty" className="p-3 text-neutral-500">
          No quizzes yet.{isFaculty && " Click the + Quiz button to add one."}
        </p>
      )}

      <ul id="wd-quiz-list" className="m-0 list-none p-0">
        {courseQuizzes.map((quiz) => (
          <li
            key={quiz._id}
            className="wd-quiz-list-item mb-3 flex items-start gap-3 border border-neutral-300 border-l-[3px] border-l-green-600 bg-white p-3"
          >
            <FaRocket className="mt-1 shrink-0 text-xl text-green-700" />
            <div className="flex-1">
              <Link
                href={`/courses/${courseId}/quizzes/${quiz._id}`}
                className="wd-quiz-link font-semibold text-neutral-900 no-underline"
              >
                {quiz.title}
              </Link>
              <div className="mt-1 text-sm text-neutral-600">
                <b>{availability(quiz)}</b> | <b>Due</b> {formatDate(quiz.dueDate)} |{" "}
                {quizPoints(questions, quiz._id)} pts | {quizQuestionCount(questions, quiz._id)} Questions
                {/* TODO (Person B, once attempts exist): students see their last score here */}
              </div>
            </div>

            {isFaculty && (
              <>
                <button
                  type="button"
                  className="mt-1"
                  title={quiz.published ? "Published (click to unpublish)" : "Unpublished (click to publish)"}
                  onClick={() => togglePublish(quiz._id)}
                >
                  {quiz.published ? (
                    <FaCheckCircle className="text-xl text-green-600" />
                  ) : (
                    <FaBan className="text-xl text-neutral-500" />
                  )}
                </button>
                <div className="relative">
                  <button
                    type="button"
                    className="mt-1 px-2"
                    onClick={() => setOpenMenu(openMenu === quiz._id ? null : quiz._id)}
                  >
                    <FaEllipsisV />
                  </button>
                  {openMenu === quiz._id && (
                    <div className="absolute right-0 z-10 w-36 rounded border bg-white text-sm shadow">
                      <Link
                        href={`/courses/${courseId}/quizzes/${quiz._id}`}
                        className="block px-3 py-2 text-neutral-900 no-underline hover:bg-neutral-100"
                      >
                        Edit
                      </Link>
                      <button
                        type="button"
                        className="block w-full px-3 py-2 text-left hover:bg-neutral-100"
                        onClick={() => {
                          deleteQuiz(quiz._id);
                          setOpenMenu(null);
                        }}
                      >
                        Delete
                      </button>
                      <button
                        type="button"
                        className="block w-full px-3 py-2 text-left hover:bg-neutral-100"
                        onClick={() => {
                          togglePublish(quiz._id);
                          setOpenMenu(null);
                        }}
                      >
                        {quiz.published ? "Unpublish" : "Publish"}
                      </button>
                    </div>
                  )}
                </div>
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
