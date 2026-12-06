"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAccountContext } from "../../../../account/AccountContext";
import {
  quizPoints,
  useQuestionsStore,
  type Question,
} from "../../../../store/questionsStore";
import { RichTextView, isBlankRichText } from "../RichText";
import {
  type AttemptQuestionResult,
  useQuizAttemptsStore,
  type QuizAttempt,
} from "../../../../store/quizAttemptsStore";
import { useQuizzesStore } from "../../../../store/quizzesStore";
import { availability, useIsFaculty } from "../utils";

type Mode = "preview" | "take";
type Result = Pick<
  QuizAttempt,
  "answers" | "score" | "pointsPossible" | "questionResults"
> & { submittedAt?: string };

function isCorrect(question: Question, answer: string | undefined) {
  if (question.type === "MULTIPLE_CHOICE") {
    return question.choices.some((choice) => choice.correct && choice._id === answer);
  }
  if (question.type === "TRUE_FALSE") {
    return answer === String(question.correctTrueFalse);
  }
  const submitted = (answer ?? "").trim().toLocaleLowerCase();
  return (
    submitted.length > 0 &&
    question.possibleAnswers.some(
      (possible) => possible.trim().toLocaleLowerCase() === submitted,
    )
  );
}

function calculateResult(questions: Question[], answers: Record<string, string>): Result {
  const pointsPossible = questions.reduce(
    (total, question) => total + Math.max(0, Number(question.points) || 0),
    0,
  );
  const score = questions.reduce(
    (total, question) =>
      total + (isCorrect(question, answers[question._id]) ? Number(question.points) : 0),
    0,
  );
  return { answers, score, pointsPossible, questionResults: [] };
}

function shuffled<T>(items: T[]) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function answerLabel(question: Question, answer: string | undefined) {
  if (!answer) return "No answer";
  if (question.type === "MULTIPLE_CHOICE") {
    return question.choices.find((choice) => choice._id === answer)?.text ?? "No answer";
  }
  if (question.type === "TRUE_FALSE") return answer === "true" ? "True" : "False";
  return answer;
}

export default function QuizRunner({ mode }: { mode: Mode }) {
  const { cid, qid } = useParams();
  const courseId = String(cid);
  const quizId = String(qid);
  const router = useRouter();
  const searchParams = useSearchParams();
  const isNewAttempt = searchParams.get("new") === "1";
  const isFaculty = useIsFaculty();
  const { currentUser } = useAccountContext();
  const quiz = useQuizzesStore((state) =>
    state.quizzes.find((item) => item._id === quizId),
  );
  const allQuestions = useQuestionsStore((state) => state.questions);
  const questions = useMemo(
    () => allQuestions.filter((question) => question.quiz === quizId),
    [allQuestions, quizId],
  );
  const attempts = useQuizAttemptsStore((state) => state.attempts);
  const submitAttempt = useQuizAttemptsStore((state) => state.submitAttempt);
  const userAttempts = attempts.filter(
    (attempt) => attempt.quizId === quizId && attempt.userId === currentUser?._id,
  );
  const lastAttempt = userAttempts.at(-1);
  const maxAttempts = quiz?.multipleAttempts ? Math.max(1, quiz.howManyAttempts) : 1;
  const remainingAttempts = Math.max(0, maxAttempts - userAttempts.length);
  const base = `/courses/${courseId}/quizzes/${quizId}`;
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [answerOrder, setAnswerOrder] = useState<Record<string, string[]>>({});
  const [started, setStarted] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [accessCode, setAccessCode] = useState("");
  const [error, setError] = useState("");
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const submitted = useRef(false);
  const currentPoints = useMemo(
    () => quizPoints(questions, quizId),
    [questions, quizId],
  );

  const finish = useCallback(
    async (submittedAnswers: Record<string, string>) => {
      if (!quiz || submitted.current) return;
      submitted.current = true;
      try {
        if (mode === "take") {
          const attempt = await submitAttempt(quizId, submittedAnswers, accessCode);
          setResult(attempt);
        } else {
          const previewResult = calculateResult(questions, submittedAnswers);
          const questionResults: AttemptQuestionResult[] = questions.map((question) => ({
            question: {
              _id: question._id,
              quiz: question.quiz,
              type: question.type,
              title: question.title,
              points: question.points,
              question: question.question,
            },
            choices: question.choices.map(({ _id, text }) => ({ _id, text })),
            correctAnswer:
              question.type === "MULTIPLE_CHOICE"
                ? question.choices.find((choice) => choice.correct)?._id || ""
                : question.type === "TRUE_FALSE"
                  ? String(question.correctTrueFalse)
                  : question.possibleAnswers.join(" / "),
            submittedAnswer: submittedAnswers[question._id] || "",
            correct: isCorrect(question, submittedAnswers[question._id]),
          }));
          setResult({ ...previewResult, questionResults });
        }
        setError("");
        setStarted(false);
      } catch (submitError) {
        submitted.current = false;
        setError(
          submitError instanceof Error
            ? submitError.message
            : "Unable to submit quiz.",
        );
      }
    },
    [accessCode, mode, questions, quiz, quizId, submitAttempt],
  );

  useEffect(() => {
    if (!started || secondsLeft === null || secondsLeft === 0) return;
    const timeoutId = window.setTimeout(
      () => setSecondsLeft((seconds) => (seconds === null ? null : Math.max(0, seconds - 1))),
      1000,
    );
    return () => window.clearTimeout(timeoutId);
  }, [secondsLeft, started]);

  useEffect(() => {
    if (started && secondsLeft === 0 && !submitted.current) void finish(answers);
  }, [answers, finish, secondsLeft, started]);

  useEffect(() => {
    if (mode === "take" && isFaculty) router.replace(`${base}/preview`);
  }, [base, isFaculty, mode, router]);

  if (!quiz) return <p>Quiz not found.</p>;
  if (mode === "preview" && !isFaculty) {
    return (
      <div role="alert" className="rounded border border-red-300 bg-red-50 p-4 text-red-800">
        Quiz preview is available to faculty only.{" "}
        <Link href={`${base}/take`}>Go to the student quiz</Link>
      </div>
    );
  }
  if (mode === "take" && isFaculty) {
    return <p>Opening preview…</p>;
  }
  if (mode === "take" && !currentUser) {
    return (
      <p>
        Sign in before taking this quiz.{" "}
        <Link href="/account/signin">Go to sign in</Link>
      </p>
    );
  }
  if (mode === "take" && (!quiz.published || availability(quiz) !== "Available")) {
    return (
      <div className="rounded border border-neutral-300 p-4">
        <p>This quiz cannot be started right now: {quiz.published ? availability(quiz) : "Not published"}.</p>
        <Link href={base}>Back to quiz details</Link>
      </div>
    );
  }
  if (questions.length === 0) {
    return (
      <div className="rounded border border-neutral-300 p-4">
        <p>This quiz does not have any questions yet.</p>
        {isFaculty && <Link href={`${base}/edit?tab=questions`}>Edit quiz questions</Link>}
      </div>
    );
  }

  const shouldShowPreviousAttempt = mode === "take" && lastAttempt && !isNewAttempt;
  const savedResult: Result | null = shouldShowPreviousAttempt
    ? lastAttempt
    : result;
  const reviewQuestions = savedResult?.questionResults.length
    ? savedResult.questionResults.map(({ question, choices }) => ({
        ...question,
        choices: choices.map((choice) => ({ ...choice, correct: false })),
        correctTrueFalse: false,
        possibleAnswers: [],
      }))
    : questions;
  const attemptAllowed =
    mode === "preview" || (remainingAttempts > 0 && (isNewAttempt || !lastAttempt));
  const visibleQuestions = quiz.oneQuestionAtATime
    ? [questions[currentQuestion]]
    : questions;
  const timeLabel =
    secondsLeft === null
      ? ""
      : `${Math.floor(secondsLeft / 60)
          .toString()
          .padStart(2, "0")}:${(secondsLeft % 60).toString().padStart(2, "0")}`;

  const begin = () => {
    if (!attemptAllowed) {
      setError("You have used all available attempts.");
      return;
    }
    setError("");
    submitted.current = false;
    setAnswers({});
    setResult(null);
    setCurrentQuestion(0);
    setAnswerOrder(
      quiz.shuffleAnswers
        ? Object.fromEntries(
            questions.map((question) => [
              question._id,
              shuffled(question.choices).map((choice) => choice._id),
            ]),
          )
        : {},
    );
    setSecondsLeft(quiz.timeLimit > 0 ? Math.floor(quiz.timeLimit * 60) : null);
    setStarted(true);
  };

  const setAnswer = (questionId: string, value: string) => {
    if (quiz.lockQuestionsAfterAnswering && answers[questionId] !== undefined) return;
    setAnswers((previous) => ({ ...previous, [questionId]: value }));
  };

  const renderQuestion = (question: Question, index: number, reviewed: boolean) => {
    const selected = (reviewed ? savedResult?.answers : answers)?.[question._id];
    const resultDetails = savedResult?.questionResults.find(
      (entry) => entry.question._id === question._id,
    );
    const correct = reviewed
      ? resultDetails?.correct ?? null
      : isCorrect(question, selected);
    const answersClass = reviewed
      ? correct === null
        ? "border-neutral-300 bg-neutral-50"
        : correct
          ? "border-green-500 bg-green-50"
          : "border-red-400 bg-red-50"
      : "border-neutral-200";
    const label = (text: string, value: string) => (
      <label key={value} className="flex items-start gap-2 rounded px-2 py-1">
        <input
          type="radio"
          name={`answer-${question._id}`}
          value={value}
          checked={selected === value}
          disabled={reviewed || !started || (quiz.lockQuestionsAfterAnswering && selected !== undefined)}
          onChange={() => setAnswer(question._id, value)}
        />
        <span>{text}</span>
      </label>
    );

    return (
      <article
        key={question._id}
        className={`mb-4 rounded border p-4 ${answersClass}`}
        aria-label={`Question ${index + 1}`}
      >
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-semibold">
            Question {index + 1}: {question.title}
          </h3>
          <span className="text-sm text-neutral-600">{question.points} pts</span>
        </div>
        <RichTextView html={question.question} className="mb-3" />
        {question.type === "MULTIPLE_CHOICE" && (
          <div className="flex flex-col gap-1">
            {(answerOrder[question._id] ?? question.choices.map((choice) => choice._id))
              .map((id) => question.choices.find((choice) => choice._id === id))
              .filter((choice) => choice !== undefined)
              .map((choice) => label(choice.text, choice._id))}
          </div>
        )}
        {question.type === "TRUE_FALSE" && (
          <div className="flex flex-col gap-1">
            {label("True", "true")}
            {label("False", "false")}
          </div>
        )}
        {question.type === "FILL_IN_BLANK" &&
          (reviewed ? (
            <p className="rounded border border-neutral-300 bg-white p-2">
              Your answer: {answerLabel(question, selected)}
            </p>
          ) : (
            <input
              className="w-full max-w-md rounded border border-neutral-300 px-3 py-2"
              aria-label={`Answer for ${question.title}`}
              value={selected ?? ""}
              disabled={
                !started ||
                (quiz.lockQuestionsAfterAnswering && selected !== undefined)
              }
              onChange={(event) => setAnswer(question._id, event.target.value)}
            />
          ))}
        {reviewed && resultDetails?.correctAnswer && !correct && (
          <p className="mt-2 text-sm text-green-800">
            Correct answer:{" "}
            {question.type === "MULTIPLE_CHOICE"
              ? question.choices.find(
                  (choice) => choice._id === resultDetails.correctAnswer,
                )?.text
              : question.type === "TRUE_FALSE"
                ? resultDetails.correctAnswer === "true"
                  ? "True"
                  : "False"
                : resultDetails.correctAnswer}
          </p>
        )}
        {reviewed && (
          <p className="mt-2 text-sm font-medium">
            {correct !== null
              ? correct
                ? "Correct"
                : "Incorrect"
              : "Answer recorded"}
          </p>
        )}
      </article>
    );
  };

  if (savedResult) {
    return (
      <div id="wd-quiz-result" className="max-w-3xl">
        <h2 className="mb-2 text-2xl font-semibold">{quiz.title} — Results</h2>
        <p className="mb-5 rounded bg-neutral-100 p-3 text-lg">
          Score: <b>{savedResult.score} / {savedResult.pointsPossible}</b>
        </p>
        {savedResult.submittedAt && (
          <p id="wd-quiz-submitted-at" className="mb-5 text-sm text-neutral-600">
            Submitted {new Date(savedResult.submittedAt).toLocaleString()}
          </p>
        )}
        {reviewQuestions.map((question, index) => renderQuestion(question, index, true))}
        <div className="flex flex-wrap gap-2">
          <Link href={base} className="rounded border px-4 py-2 text-sm no-underline">
            Back to quiz
          </Link>
          {mode === "preview" && (
            <Link href={`${base}/edit?tab=questions`} className="rounded bg-red-600 px-4 py-2 text-sm text-white no-underline">
              Edit Quiz
            </Link>
          )}
          {mode === "take" && remainingAttempts > 0 && availability(quiz) === "Available" && (
            <Link href={`${base}/take?new=1`} className="rounded bg-red-600 px-4 py-2 text-sm text-white no-underline">
              Start Another Attempt
            </Link>
          )}
        </div>
      </div>
    );
  }

  if (mode === "take" && !attemptAllowed) {
    return (
      <div className="rounded border border-neutral-300 p-4">
        <p>You have used all available attempts.</p>
        {lastAttempt && <Link href={base}>View your last attempt</Link>}
      </div>
    );
  }

  return (
    <div id={`wd-quiz-${mode}`} className="max-w-3xl">
      <h2 className="text-2xl font-semibold">{quiz.title}</h2>
      {mode === "preview" && (
        <p className="my-3 rounded bg-red-50 p-3 text-red-800">
          Preview mode — responses are not saved.
        </p>
      )}
      {mode === "preview" && !started && (
        <Link
          href={`${base}/edit?tab=questions`}
          className="mb-4 inline-flex rounded border border-neutral-300 px-4 py-2 text-sm no-underline"
        >
          Edit Quiz
        </Link>
      )}
      {!started && (
        <div className="my-4 rounded border border-neutral-300 p-4">
          {isBlankRichText(quiz.description) ? (
            <p className="mb-3">Review the instructions before starting.</p>
          ) : (
            <RichTextView html={quiz.description} className="mb-3" />
          )}
          <p className="mb-3 text-sm text-neutral-600">
            {questions.length} questions · {currentPoints} points ·{" "}
            {quiz.timeLimit > 0 ? `${quiz.timeLimit} minutes` : "No time limit"}
          </p>
          {quiz.requiresAccessCode && (
            <label className="mb-3 block max-w-sm">
              <span className="mb-1 block">Access code</span>
              <input
                className="w-full rounded border border-neutral-300 px-3 py-2"
                value={accessCode}
                onChange={(event) => setAccessCode(event.target.value)}
              />
            </label>
          )}
          {error && <p role="alert" className="mb-3 text-sm text-red-700">{error}</p>}
          <button
            type="button"
            onClick={begin}
            className="rounded bg-red-600 px-4 py-2 text-sm font-medium text-white"
          >
            {mode === "preview" ? "Begin Preview" : "Begin Quiz"}
          </button>
        </div>
      )}
      {started && (
        <>
          <div className="my-3 flex items-center justify-between text-sm text-neutral-600">
            <span>
              {quiz.oneQuestionAtATime
                ? `Question ${currentQuestion + 1} of ${questions.length}`
                : `${questions.length} questions`}
            </span>
            {timeLabel && <span role="timer">Time remaining: {timeLabel}</span>}
          </div>
          {visibleQuestions.map((question) =>
            question ? renderQuestion(question, questions.indexOf(question), false) : null,
          )}
          {error && <p role="alert" className="mb-3 text-sm text-red-700">{error}</p>}
          <div className="flex justify-between gap-2">
            {quiz.oneQuestionAtATime && currentQuestion > 0 ? (
              <button
                type="button"
                onClick={() => setCurrentQuestion((index) => index - 1)}
                className="rounded border border-neutral-300 px-4 py-2 text-sm"
              >
                Previous
              </button>
            ) : <span />}
            {quiz.oneQuestionAtATime && currentQuestion < questions.length - 1 ? (
              <button
                type="button"
                onClick={() => setCurrentQuestion((index) => index + 1)}
                className="rounded bg-red-600 px-4 py-2 text-sm font-medium text-white"
              >
                Next
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void finish(answers)}
                className="rounded bg-red-600 px-4 py-2 text-sm font-medium text-white"
              >
                Submit Quiz
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
