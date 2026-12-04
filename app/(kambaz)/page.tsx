import Link from "next/link";

export default function Kambaz() {
  return (
    <main className="mx-auto max-w-4xl py-10">
      <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-red-700">
        Kambaz · Final Project
      </p>
      <h1 className="mb-4 text-4xl font-bold">Quizzes, built for learning.</h1>
      <p className="mb-8 max-w-2xl text-lg text-neutral-600">
        Create assessments, preview questions, and take course quizzes with
        saved scores and attempt history.
      </p>
      <div className="flex flex-wrap gap-3">
        <Link
          href="/account/signin"
          className="rounded bg-red-600 px-5 py-3 font-medium text-white no-underline"
        >
          Open Kambaz
        </Link>
        <Link
          href="/team"
          className="rounded border border-neutral-300 px-5 py-3 font-medium no-underline"
        >
          Team &amp; project repositories
        </Link>
      </div>
    </main>
  );
}
