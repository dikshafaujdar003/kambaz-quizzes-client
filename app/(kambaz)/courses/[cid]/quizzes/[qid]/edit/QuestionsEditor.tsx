"use client";

// OWNER: Person B — Questions tab of the Quiz Editor
import { useState } from "react";
import { FaPlus, FaTrash } from "react-icons/fa";
import {
  newQuestion,
  quizPoints,
  useQuestionsStore,
  type Question,
  type QuestionType,
} from "../../../../../store/questionsStore";

export default function QuestionsEditor({ quizId }: { quizId: string }) {
  const questions = useQuestionsStore((s) => s.questions);
  const addQuestion = useQuestionsStore((s) => s.addQuestion);
  const updateQuestion = useQuestionsStore((s) => s.updateQuestion);
  const deleteQuestion = useQuestionsStore((s) => s.deleteQuestion);
  const [editingId, setEditingId] = useState<string | null>(null);
  const quizQuestions = questions.filter((q) => q.quiz === quizId);

  const addNew = () => {
    const q = newQuestion(quizId);
    addQuestion(q);
    setEditingId(q._id); // new questions open in edit mode
  };

  return (
    <div id="wd-quiz-questions">
      <div className="mb-4 flex items-center justify-between">
        <span>
          Points: <b>{quizPoints(questions, quizId)}</b>
        </span>
        <button
          type="button"
          id="wd-new-question"
          onClick={addNew}
          className="inline-flex items-center gap-1 rounded border border-neutral-300 bg-neutral-100 px-4 py-2 text-sm"
        >
          <FaPlus /> New Question
        </button>
      </div>

      {quizQuestions.length === 0 && (
        <p className="text-neutral-500">No questions yet. Click + New Question.</p>
      )}

      {quizQuestions.map((q, i) =>
        editingId === q._id ? (
          <QuestionForm
            key={q._id}
            question={q}
            onCancel={() => setEditingId(null)}
            onSave={(updated) => {
              updateQuestion(updated);
              setEditingId(null);
            }}
          />
        ) : (
          <div key={q._id} className="mb-3 rounded border border-neutral-300">
            <div className="flex justify-between bg-neutral-100 px-3 py-2">
              <b>
                Question {i + 1}: {q.title}
              </b>
              <span>{q.points} pts</span>
            </div>
            <div className="p-3">
              <p className="mb-2">
                {q.question || <i className="text-neutral-400">No question text</i>}
              </p>
              <div className="flex gap-2">
                <button type="button" onClick={() => setEditingId(q._id)} className="rounded border px-3 py-1 text-sm">
                  Edit
                </button>
                <button type="button" onClick={() => deleteQuestion(q._id)} className="rounded border px-3 py-1 text-sm text-red-600">
                  Delete
                </button>
              </div>
            </div>
          </div>
        ),
      )}
    </div>
  );
}

function QuestionForm({
  question,
  onSave,
  onCancel,
}: {
  question: Question;
  onSave: (q: Question) => void;
  onCancel: () => void;
}) {
  const [q, setQ] = useState<Question>(question);
  const set = <K extends keyof Question>(k: K, v: Question[K]) => setQ({ ...q, [k]: v });
  const input = "rounded border border-neutral-300 px-2 py-1";

  return (
    <div className="mb-3 flex flex-col gap-3 rounded border border-neutral-300 p-3">
      <div className="flex flex-wrap items-center gap-2">
        <input className={`flex-1 ${input}`} value={q.title} onChange={(e) => set("title", e.target.value)} placeholder="Question title" />
        <select className={input} value={q.type} onChange={(e) => set("type", e.target.value as QuestionType)}>
          <option value="MULTIPLE_CHOICE">Multiple Choice</option>
          <option value="TRUE_FALSE">True/False</option>
          <option value="FILL_IN_BLANK">Fill in the Blank</option>
        </select>
        <label className="flex items-center gap-1">
          pts:
          <input type="number" min={0} className={`w-20 ${input}`} value={q.points} onChange={(e) => set("points", Number(e.target.value))} />
        </label>
      </div>

      <label className="flex flex-col gap-1">
        <b>Question:</b>
        {/* TODO (Person B): swap for a WYSIWYG editor */}
        <textarea rows={4} className={input} value={q.question} onChange={(e) => set("question", e.target.value)} />
      </label>

      <b>Answers:</b>

      {q.type === "MULTIPLE_CHOICE" && (
        <div className="flex flex-col gap-2">
          {q.choices.map((c) => (
            <div key={c._id} className="flex items-center gap-2">
              <input
                type="radio"
                name={`correct-${q._id}`}
                title="Mark as the correct answer"
                checked={c.correct}
                onChange={() => set("choices", q.choices.map((x) => ({ ...x, correct: x._id === c._id })))}
              />
              <textarea
                rows={1}
                className={`flex-1 ${input} ${c.correct ? "border-green-600" : ""}`}
                value={c.text}
                onChange={(e) => set("choices", q.choices.map((x) => (x._id === c._id ? { ...x, text: e.target.value } : x)))}
              />
              <button type="button" title="Remove choice" onClick={() => set("choices", q.choices.filter((x) => x._id !== c._id))}>
                <FaTrash className="text-red-600" />
              </button>
            </div>
          ))}
          <button
            type="button"
            className="self-end text-sm text-red-600"
            onClick={() => set("choices", [...q.choices, { _id: crypto.randomUUID(), text: "", correct: false }])}
          >
            + Add Another Answer
          </button>
        </div>
      )}

      {q.type === "TRUE_FALSE" && (
        <div className="flex flex-col gap-1">
          <label className="flex items-center gap-2">
            <input type="radio" checked={q.correctTrueFalse} onChange={() => set("correctTrueFalse", true)} /> True
          </label>
          <label className="flex items-center gap-2">
            <input type="radio" checked={!q.correctTrueFalse} onChange={() => set("correctTrueFalse", false)} /> False
          </label>
        </div>
      )}

      {q.type === "FILL_IN_BLANK" && (
        <div className="flex flex-col gap-2">
          {q.possibleAnswers.map((a, i) => (
            <div key={i} className="flex items-center gap-2">
              <span className="w-36 text-sm">Possible Answer</span>
              <input
                className={`flex-1 ${input}`}
                value={a}
                onChange={(e) => set("possibleAnswers", q.possibleAnswers.map((x, j) => (j === i ? e.target.value : x)))}
              />
              <button type="button" title="Remove answer" onClick={() => set("possibleAnswers", q.possibleAnswers.filter((_, j) => j !== i))}>
                <FaTrash className="text-red-600" />
              </button>
            </div>
          ))}
          <button type="button" className="self-end text-sm text-red-600" onClick={() => set("possibleAnswers", [...q.possibleAnswers, ""])}>
            + Add Another Answer
          </button>
        </div>
      )}

      <div className="flex gap-2 border-t pt-3">
        <button type="button" onClick={onCancel} className="rounded border border-neutral-300 px-4 py-1 text-sm">
          Cancel
        </button>
        <button type="button" onClick={() => onSave(q)} className="rounded bg-red-600 px-4 py-1 text-sm font-medium text-white">
          Update Question
        </button>
      </div>
    </div>
  );
}
