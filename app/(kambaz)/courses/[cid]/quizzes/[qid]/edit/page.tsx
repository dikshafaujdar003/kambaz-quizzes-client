"use client";

// OWNER: Person A — Quiz Editor, Details tab (the Questions tab is Person B's component)
import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { FaBan, FaCheckCircle } from "react-icons/fa";
import {
  useQuizzesStore,
  type AssignmentGroup,
  type Quiz,
  type QuizType,
} from "../../../../../store/quizzesStore";
import { quizPoints, useQuestionsStore } from "../../../../../store/questionsStore";
import QuestionsEditor from "./QuestionsEditor";

export default function QuizEditor() {
  const { cid, qid } = useParams();
  const courseId = String(cid);
  const quizId = String(qid);
  const router = useRouter();
  const existing = useQuizzesStore((s) => s.findQuiz(quizId));
  const updateQuiz = useQuizzesStore((s) => s.updateQuiz);
  const questions = useQuestionsStore((s) => s.questions);
  const [tab, setTab] = useState<"details" | "questions">("details");
  const [quiz, setQuiz] = useState<Quiz | undefined>(existing);

  if (!quiz) return <p>Quiz not found.</p>;

  const set = <K extends keyof Quiz>(key: K, value: Quiz[K]) => setQuiz({ ...quiz, [key]: value });
  const listUrl = `/courses/${courseId}/quizzes`;
  const save = () => {
    updateQuiz(quiz);
    router.push(`${listUrl}/${quizId}`);
  };
  const saveAndPublish = () => {
    updateQuiz({ ...quiz, published: true });
    router.push(listUrl);
  };
  const cancel = () => router.push(listUrl);

  type BoolKey = {
    [K in keyof Quiz]: Quiz[K] extends boolean ? K : never;
  }[keyof Quiz];
  const checkbox = (key: BoolKey, label: string) => (
    <label className="flex items-center gap-2">
      <input type="checkbox" checked={quiz[key]} onChange={(e) => set(key, e.target.checked)} />
      {label}
    </label>
  );
  const input = "rounded border border-neutral-300 px-3 py-2";

  return (
    <div id="wd-quiz-editor" className="max-w-3xl">
      <div className="mb-2 flex justify-end gap-4 text-sm">
        <span>Points {quizPoints(questions, quizId)}</span>
        <span className="inline-flex items-center gap-1">
          {existing?.published ? (
            <><FaCheckCircle className="text-green-600" /> Published</>
          ) : (
            <><FaBan className="text-neutral-500" /> Not Published</>
          )}
        </span>
      </div>

      <div className="mb-4 flex border-b">
        {(["details", "questions"] as const).map((t) => (
          <button
            key={t}
            id={`wd-quiz-${t}-tab`}
            type="button"
            onClick={() => setTab(t)}
            className={`-mb-px px-4 py-2 capitalize ${
              tab === t ? "rounded-t border border-b-white bg-white" : "text-red-600"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "questions" ? (
        <QuestionsEditor quizId={quizId} />
      ) : (
        <div className="flex flex-col gap-4">
          <input id="wd-quiz-title" className={input} value={quiz.title} onChange={(e) => set("title", e.target.value)} />

          <label className="flex flex-col gap-1">
            Quiz Instructions:
            {/* TODO (Person A): swap for a WYSIWYG editor (e.g. react-quill-new or TipTap) */}
            <textarea id="wd-quiz-description" rows={5} className={input} value={quiz.description} onChange={(e) => set("description", e.target.value)} />
          </label>

          <div className="grid grid-cols-[10rem_1fr] items-center gap-3">
            <span className="text-right">Quiz Type</span>
            <select id="wd-quiz-type" className={input} value={quiz.quizType} onChange={(e) => set("quizType", e.target.value as QuizType)}>
              {["Graded Quiz", "Practice Quiz", "Graded Survey", "Ungraded Survey"].map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>

            <span className="text-right">Assignment Group</span>
            <select id="wd-quiz-group" className={input} value={quiz.assignmentGroup} onChange={(e) => set("assignmentGroup", e.target.value as AssignmentGroup)}>
              {["Quizzes", "Exams", "Assignments", "Project"].map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>

            <span />
            <div className="flex flex-col gap-2 rounded border border-neutral-300 p-3">
              <b>Options</b>
              {checkbox("shuffleAnswers", "Shuffle Answers")}
              <label className="flex items-center gap-2">
                Time Limit
                <input type="number" min={1} className="w-20 rounded border px-2 py-1" value={quiz.timeLimit} onChange={(e) => set("timeLimit", Number(e.target.value))} />
                Minutes
              </label>
              {checkbox("multipleAttempts", "Allow Multiple Attempts")}
              {quiz.multipleAttempts && (
                <label className="ml-6 flex items-center gap-2">
                  How Many Attempts
                  <input type="number" min={1} className="w-20 rounded border px-2 py-1" value={quiz.howManyAttempts} onChange={(e) => set("howManyAttempts", Number(e.target.value))} />
                </label>
              )}
              <label className="flex items-center gap-2">
                Show Correct Answers
                <select className="rounded border px-2 py-1" value={quiz.showCorrectAnswers} onChange={(e) => set("showCorrectAnswers", e.target.value)}>
                  {["Immediately", "After last attempt", "After due date", "Never"].map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              </label>
              <label className="flex items-center gap-2">
                Access Code
                <input className="rounded border px-2 py-1" value={quiz.accessCode} onChange={(e) => set("accessCode", e.target.value)} />
              </label>
              {checkbox("oneQuestionAtATime", "One Question at a Time")}
              {checkbox("webcamRequired", "Webcam Required")}
              {checkbox("lockQuestionsAfterAnswering", "Lock Questions After Answering")}
            </div>

            <span className="self-start pt-2 text-right">Assign</span>
            <div className="flex flex-col gap-2 rounded border border-neutral-300 p-3">
              <label className="flex flex-col">
                Due
                <input type="datetime-local" id="wd-quiz-due" className={input} value={quiz.dueDate} onChange={(e) => set("dueDate", e.target.value)} />
              </label>
              <div className="flex gap-2">
                <label className="flex flex-1 flex-col">
                  Available from
                  <input type="datetime-local" id="wd-quiz-available" className={input} value={quiz.availableDate} onChange={(e) => set("availableDate", e.target.value)} />
                </label>
                <label className="flex flex-1 flex-col">
                  Until
                  <input type="datetime-local" id="wd-quiz-until" className={input} value={quiz.untilDate} onChange={(e) => set("untilDate", e.target.value)} />
                </label>
              </div>
            </div>
          </div>

          <hr />
          <div className="flex justify-end gap-2">
            <button type="button" id="wd-quiz-cancel" onClick={cancel} className="rounded border border-neutral-300 px-4 py-2 text-sm">
              Cancel
            </button>
            <button type="button" id="wd-quiz-save-publish" onClick={saveAndPublish} className="rounded border border-neutral-300 px-4 py-2 text-sm">
              Save &amp; Publish
            </button>
            <button type="button" id="wd-quiz-save" onClick={save} className="rounded bg-red-600 px-4 py-2 text-sm font-medium text-white">
              Save
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
