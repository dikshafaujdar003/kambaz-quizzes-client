"use client";

// OWNER: Person B — Quiz Preview / Take Quiz screen (your first real task)
// Plan:
//  1. Get this quiz's questions from useQuestionsStore (filter by q.quiz === quizId).
//  2. Keep answers in state: useState<Record<string, string>>({}) keyed by question _id.
//  3. Render each question by type: radio list (MC), True/False radios, text input (blank).
//  4. On Submit, score it. For fill-in-the-blank, compare answer.trim().toLowerCase()
//     with each possibleAnswers entry, also lowercased.
//  5. Show the total score and mark each question green ✓ or red ✗.
//  6. Faculty: keep the "Edit Quiz" button below. Nothing gets saved for faculty.
//  7. Students (after A5/A6): save the attempt and enforce howManyAttempts.
import Link from "next/link";
import { useParams } from "next/navigation";
import { FaPencilAlt } from "react-icons/fa";
import { useQuizzesStore } from "../../../../../store/quizzesStore";
import { useIsFaculty } from "../../utils";

export default function QuizPreview() {
  const { cid, qid } = useParams();
  const courseId = String(cid);
  const quizId = String(qid);
  const isFaculty = useIsFaculty();
  const quiz = useQuizzesStore((s) => s.quizzes.find((q) => q._id === quizId));
  if (!quiz) return <p>Quiz not found.</p>;

  return (
    <div id="wd-quiz-preview" className="max-w-3xl">
      <h2 className="text-2xl font-semibold">{quiz.title}</h2>
      {isFaculty && (
        <p className="my-2 rounded bg-red-50 p-2 text-red-700">
          ⓘ This is a preview of the published version of the quiz
        </p>
      )}
      <p className="text-neutral-500">TODO (Person B): render the questions here.</p>
      {isFaculty && (
        <Link
          href={`/courses/${courseId}/quizzes/${quizId}/edit`}
          className="mt-4 inline-flex items-center gap-1 rounded border border-neutral-300 px-4 py-2 text-sm text-neutral-900 no-underline"
        >
          <FaPencilAlt /> Edit Quiz
        </Link>
      )}
    </div>
  );
}
