import Link from "next/link";

const members = ["Diksha Faujdar", "Nithya Vangala"];

export default function TeamPage() {
  return (
    <main className="mx-auto max-w-3xl py-8">
      <p className="mb-2 text-sm font-semibold uppercase tracking-[0.15em] text-red-700">
        Kambaz Quizzes · Final Project
      </p>
      <h1 className="mb-6 text-3xl font-bold">Team &amp; project information</h1>

      <section className="mb-8 rounded-lg border border-neutral-200 bg-white p-5">
        <h2 className="mb-3 text-xl font-semibold">Team members</h2>
        <ul className="list-inside list-disc space-y-2">
          {members.map((member) => (
            <li key={member}>
              {member} <span className="text-neutral-600">— CS 5610, Section 9</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mb-8 rounded-lg border border-neutral-200 bg-white p-5">
        <h2 className="mb-3 text-xl font-semibold">Project repositories</h2>
        <ul className="space-y-3">
          <li>
            <span className="mr-2 font-medium">Front end:</span>
            <a
              href="https://github.com/dikshafaujdar003/kambaz-quizzes-client"
              target="_blank"
              rel="noreferrer"
              className="text-red-700 underline"
            >
              github.com/dikshafaujdar003/kambaz-quizzes-client
            </a>
          </li>
          <li>
            <span className="mr-2 font-medium">Server:</span>
            <a
              href="https://github.com/dikshafaujdar003/kambaz-quizzes-server"
              target="_blank"
              rel="noreferrer"
              className="text-red-700 underline"
            >
              github.com/dikshafaujdar003/kambaz-quizzes-server
            </a>
          </li>
        </ul>
      </section>

      <Link href="/" className="text-sm text-red-700 underline">
        Back to project landing page
      </Link>
    </main>
  );
}
