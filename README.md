# Kambaz Quizzes

Final project extension for Kambaz, with faculty quiz authoring and preview,
student quiz attempts, and saved results.

## Run locally

Start the API first from the separate `kambaz-quizzes-server` repository:

```bash
npm install
cp .env.example .env
npm run dev
```

Then, in this repository, start the client:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The client connects to
`http://localhost:4000` by default. If the API uses another address, set
`NEXT_PUBLIC_API_URL` in the client environment.

## Quiz workflows

- Faculty can create, edit, publish, preview, and delete course quizzes.
- Quiz settings include quiz type, assignment group, points, shuffle, time
  limit, multiple attempts, answer visibility, access code, question locking,
  and availability dates.
- Questions support multiple choice, true/false, and fill-in-the-blank answers.
- Students can take published and currently available quizzes, submit answers,
  review their latest result, and retake quizzes within the configured limit.
- Accounts, courses, enrollments, quizzes, questions, and attempts are stored
  by the API in its JSON data file. This data is shared by clients that use the
  same deployed API.

## Project information

- Team: Diksha Faujdar and Nithya Vangala
- Course section: CS 5610, Section 9
- Front end: [kambaz-quizzes-client](https://github.com/dikshafaujdar003/kambaz-quizzes-client)
- Server project: [kambaz-quizzes-server](https://github.com/dikshafaujdar003/kambaz-quizzes-server)

The landing page and team details are available at `/` and `/team`.
The API source and its setup instructions are in the separate
[kambaz-quizzes-server repository](https://github.com/dikshafaujdar003/kambaz-quizzes-server).
The API saves data to `data/kambaz-quizzes.json`; deployments need persistent
storage for that file.

## Connecting the projects

For deployment, set `NEXT_PUBLIC_API_URL` to the API's public address on the
front-end host. On the API host, set `CLIENT_URL`, `SESSION_SECRET`,
`SERVER_ENV=production`, and `KAMBAZ_DATA_DIR`. Deploy the API over HTTPS and
configure persistent storage at `KAMBAZ_DATA_DIR`.
