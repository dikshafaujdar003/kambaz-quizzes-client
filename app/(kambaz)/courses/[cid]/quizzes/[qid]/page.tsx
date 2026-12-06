"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { FaPencilAlt } from "react-icons/fa";
import { useQuizzesStore } from "../../../../store/quizzesStore";
import {
  quizPoints,
  quizQuestionCount,
  useQuestionsStore,
} from "../../../../store/questionsStore";
import { useQuizAttemptsStore } from "../../../../store/quizAttemptsStore";
import { availability, formatDate, useIsFaculty } from "../utils";
import { RichTextView } from "../RichText";
import { useAccountContext } from "../../../../account/AccountContext";

const yesNo = (b: boolean) => (b ? "Yes" : "No");

export default function QuizDetails() {
  const { cid, qid } = useParams();
  const courseId = String(cid);
  const quizId = String(qid);
  const isFaculty = useIsFaculty();
  const quiz = useQuizzesStore((s) => s.quizzes.find((q) => q._id === quizId));
  const questions = useQuestionsStore((s) => s.questions);
  const { currentUser } = useAccountContext();
  const attempts = useQuizAttemptsStore((s) => s.attempts);
  const userAttempts = attempts.filter(
    (attempt) => attempt.quizId === quizId && attempt.userId === currentUser?._id,
  );
  const maxAttempts = quiz?.multipleAttempts ? quiz.howManyAttempts : 1;
  const lastAttempt = userAttempts.at(-1);
  const isAvailable = quiz ? availability(quiz) === "Available" : false;
  const base = `/courses/${courseId}/quizzes/${quizId}`;

  if (!quiz) return <p>Quiz not found.</p>;

  if (!isFaculty) {
    return (
      <div id="wd-quiz-details">
        <h2 className="mb-3 text-2xl font-semibold">{quiz.title}</h2>
        <RichTextView html={quiz.description} className="mb-4 text-neutral-600" />
        <dl className="mb-5 grid max-w-xl grid-cols-[10rem_1fr] gap-y-2">
          <dt className="font-medium">Due</dt>
          <dd>{formatDate(quiz.dueDate)}</dd>
          <dt className="font-medium">Available until</dt>
          <dd>{formatDate(quiz.untilDate)}</dd>
          <dt className="font-medium">Time limit</dt>
          <dd>{quiz.timeLimit} minutes</dd>
          <dt className="font-medium">Attempts</dt>
          <dd>
            {userAttempts.length} of {maxAttempts}
          </dd>
          <dt className="font-medium">Questions</dt>
          <dd>{quizQuestionCount(questions, quizId)}</dd>
          <dt className="font-medium">Points</dt>
          <dd>{quizPoints(questions, quizId)}</dd>
        </dl>
        {lastAttempt && (
          <p className="mb-4 rounded bg-neutral-100 p-3">
            Last score: <b>{lastAttempt.score} / {lastAttempt.pointsPossible}</b>
          </p>
        )}
        {lastAttempt && (
          <Link
            href={`${base}/take`}
            className="mr-2 inline-flex rounded border border-neutral-300 px-4 py-2 text-sm no-underline"
          >
            View Last Attempt
          </Link>
        )}
        {userAttempts.length < maxAttempts && isAvailable ? (
          <Link
            href={`${base}/take?new=1`}
            id="wd-start-quiz"
            className="inline-flex rounded bg-red-600 px-4 py-2 text-sm font-medium text-white no-underline"
          >
            {lastAttempt ? "Start Another Attempt" : "Start Quiz"}
          </Link>
        ) : (
          <p className="mt-2 text-sm text-neutral-600">
            {userAttempts.length >= maxAttempts
              ? "You have used all available attempts."
              : availability(quiz)}
          </p>
        )}
      </div>
    );
  }

  const rows: [string, string][] = [
    ["Quiz Type", quiz.quizType],
    ["Points", String(quizPoints(questions, quiz._id))],
    ["Assignment Group", quiz.assignmentGroup],
    ["Shuffle Answers", yesNo(quiz.shuffleAnswers)],
    ["Time Limit", `${quiz.timeLimit} Minutes`],
    ["Multiple Attempts", yesNo(quiz.multipleAttempts)],
    ["How Many Attempts", String(quiz.howManyAttempts)],
    ["Show Correct Answers", quiz.showCorrectAnswers],
    ["Access Code", quiz.accessCode || "None"],
    ["One Question at a Time", yesNo(quiz.oneQuestionAtATime)],
    ["Webcam Required", yesNo(quiz.webcamRequired)],
    ["Lock Questions After Answering", yesNo(quiz.lockQuestionsAfterAnswering)],
  ];
  const button = "inline-flex items-center gap-1 rounded border border-neutral-300 bg-neutral-100 px-4 py-2 text-sm text-neutral-900 no-underline";

  return (
    <div id="wd-quiz-details" className="max-w-3xl">
      <div className="mb-4 flex justify-center gap-2 border-b pb-4">
        <Link href={`${base}/preview`} id="wd-quiz-preview" className={button}>
          Preview
        </Link>
        <Link href={`${base}/edit`} id="wd-quiz-edit" className={button}>
          <FaPencilAlt /> Edit
        </Link>
      </div>

      <h2 className="mb-4 text-2xl font-semibold">{quiz.title}</h2>
      <dl className="mb-6 grid grid-cols-[16rem_1fr] gap-y-2">
        {rows.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="pr-4 text-right font-semibold">{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      <table className="w-full border-t text-left">
        <thead>
          <tr>
            <th className="py-2">Due</th>
            <th>Available from</th>
            <th>Until</th>
          </tr>
        </thead>
        <tbody>
          <tr className="border-t">
            <td className="py-2">{formatDate(quiz.dueDate)}</td>
            <td>{formatDate(quiz.availableDate)}</td>
            <td>{formatDate(quiz.untilDate)}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
