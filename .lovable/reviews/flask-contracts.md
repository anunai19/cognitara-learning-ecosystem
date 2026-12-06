# Flask integration contract review

The existing Flask + SQLite application remains the source of truth. No backend or database changes have been made, and no API calls are wired without verified contracts.

## Required implementation details

| Endpoint              | Missing contract                                                                      |
| --------------------- | ------------------------------------------------------------------------------------- |
| GET/POST /api/student | Identification/session rules; registration/update fields; response; validation errors |
| GET /api/quiz         | Topic/student query parameters; question IDs; option format; quiz/attempt lifecycle   |
| POST /api/check       | Answer payload; question/attempt identifier; feedback and explanation response        |
| POST /api/submit      | Submission format; score result; persistence; duplicate-submission behavior           |
| GET /api/progress     | Student selector; topic scores; timestamps; practice accuracy; empty response         |
| GET /api/analysis     | Attempt/student selector; weak/strong criteria; recommendation shape                  |
| GET /api/history      | Student selector; records; timestamps; pagination/order                               |
| GET /api/topics       | Topic IDs/names; available learning-material fields                                   |

Also required: error status/body formats, authentication/cookies, CORS setup and any route helpers that build responses. Confirm how targeted practice differs from diagnostic quizzes and how learning approaches and topic material are obtained by the existing system.

`http://127.0.0.1:5000` is reachable only on the machine running Flask. A deployed frontend requires a reachable HTTPS backend and permitted frontend origin. No guessed calls or proxy have been added.
