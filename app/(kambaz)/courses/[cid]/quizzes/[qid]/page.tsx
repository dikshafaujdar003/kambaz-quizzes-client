"use client";

// OWNER: Person A — Quiz Details screen (/courses/[cid]/quizzes/[qid])
import Link from "next/link";
import { useParams } from "next/navigation";
import { FaPencilAlt } from "react-icons/fa";
import { useQuizzesStore } from "../../../../store/quizzesStore";
import { quizPoints, useQuestionsStore } from "../../../../store/questionsStore";
import { formatDate, useIsFaculty } from "../utils";

const yesNo = (b: boolean) => (b ? "Yes" : "No");

export default function QuizDetails() {
  const { cid, qid } = useParams();
  const courseId = String(cid);
  const quizId = String(qid);
  const isFaculty = useIsFaculty();
  const quiz = useQuizzesStore((s) => s.quizzes.find((q) => q._id === quizId));
  const questions = useQuestionsStore((s) => s.questions);
  const base = `/courses/${courseId}/quizzes/${quizId}`;

  if (!quiz) return <p>Quiz not found.</p>;

  // Students only get a Start button (Person B builds the taking screen).
  if (!isFaculty) {
    return (
      <div id="wd-quiz-details">
        <h2 className="mb-3 text-2xl font-semibold">{quiz.title}</h2>
        <p className="mb-4 text-neutral-600">{quiz.description}</p>
        <Link
          href={`${base}/preview`}
          id="wd-start-quiz"
          className="rounded bg-red-600 px-4 py-2 text-sm font-medium text-white no-underline"
        >
          Start Quiz
        </Link>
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
