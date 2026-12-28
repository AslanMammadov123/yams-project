# Member 2 — Integration instructions

This module is adapted to the shared schema.sql, config/db.js, app.js, authRoutes.js, auth.js and authController.js supplied by Person 1. It is not a second standalone application. It requires the group's shared application and database.

## Files and responsibilities

- Student registration, profile, PDF CV uploads/replacement and approved matching results: studentRoutes, studentController, studentModel, the member2 middleware and EJS views.
- Admin reports: reportRoutes, reportController, reportModel and reports.ejs.
- member2.css and the EJS partials provide the existing module's styling; use them locally until the team agrees on its final common layout.
- tests/rules.test.js covers project-specific validation rules.

Do not overwrite Person 1's app.js, config/db.js, authRoutes, auth middleware, authController, schema, Docker configuration, package.json, package-lock.json or README. The original standalone demo, example users/companies, personal uploads, .env and node_modules are intentionally absent.

## Integration by the team

Copy the contents of this folder into the root of the cloned yams-project repository, merging directories, not replacing existing directories. If an identically named file exists, inspect it before replacing it.

In the shared app.js, add these two imports alongside the existing route imports:

```js
import studentRoutes from './routes/studentRoutes.js';
import reportRoutes from './routes/reportRoutes.js';
```

After the session middleware and res.locals middleware, and before the generic /admin router and 404 handler, add:

```js
app.use('/student', studentRoutes);
app.use('/admin/reports', reportRoutes);
```

Both routes use Person 1's requireRole middleware on protected pages. Public registration is not restricted to logged-in users. Person 1's actual login stores the user ID in req.session.user.id and the role in req.session.user.role. The student module uses this structure; it does not create a separate login system.

The app needs its normal shared dependencies, plus multer, bcrypt and express-validator if not already present. Use npm install for dependencies missing from the group's package.json and coordinate package-lock changes rather than replacing these files.

### Navigation

Add the following links to the group's common layout/home/login page, depending on the current role:

| Page | URL |
| --- | --- |
| Student registration (public) | /student/register |
| Student profile and CV (student) | /student/profile |
| Student matching results (student) | /student/matches |
| Administrator reports (admin) | /admin/reports |

## Shared database contract

- Users: name, surname, email, password_hash, role.
- Students: user_id is primary key and references users.id. The student's first and last name are retrieved from users.
- Student sectors and matches use students.user_id as their student_id.
- CV files are recorded in students.cv_path.
- Accepted interview languages are Turkish and English.
- Matching status values are suggested and approved. Only approved records appear in the student result page and interview-related statistics.
- Do not import the old demo schema or use the old demo database for the unified app. The group must initialize the actual shared database and seed required departments, sectors, administrator accounts and meaningful test data.

## CV settings (coordinate with Persons 1 and 3)

In the group's local .env, add:

```dotenv
CV_UPLOAD_DIR=./private_uploads/cvs
CV_DEADLINE=2027-01-05T23:59:00+03:00
```

The date above is a **temporary demonstration example**, not the real project application deadline. Set the group's actual deadline in ISO format including the timezone. If the deadline is missing, malformed or passed, uploads are closed; the rest of the application can still run.

The agreed storage contract must be shared with Person 3: this module stores a randomly generated PDF basename in students.cv_path, relative to the directory CV_UPLOAD_DIR (not relative to public/ or an arbitrary absolute path). For downloading, Person 3 must verify the requesting company has an approved match with the student, then resolve the filename safely under the same private directory. The directory must never be exposed through express.static. Keep private_uploads/ and .env out of Git. Coordinate on a single definition before final submission. Existing test CVs from the standalone demo are not migrated.

## Meaningful commits

Student registration, profile, CV and matches share the same MVC files; commit them as one coherent student module rather than staging partial broken files. Reports and validation tests can be separate commits. Stage exact paths and review git diff --cached --stat prior to committing.

1. Student module:
   git add controllers/studentController.js models/studentModel.js routes/studentRoutes.js middleware/member2Csrf.js middleware/member2Rules.js middleware/member2Upload.js middleware/member2Validation.js views/member2/_start.ejs views/member2/_end.ejs views/member2/_errors.ejs views/member2/register.ejs views/member2/profile.ejs views/member2/matches.ejs public/member2.css
   git commit -m "Add student registration, profile, CV and matching results"

2. Reports:
   git add controllers/reportController.js models/reportModel.js routes/reportRoutes.js views/member2/reports.ejs
   git commit -m "Add administrator reports"

3. Tests and integration notes:
   git add tests/rules.test.js MEMBER2_INTEGRATION.md
   git commit -m "Add validation tests and integration instructions"

Integrate app.js, package changes, navigation and .gitignore in a separate coordinated commit once Person 1's shared files are present. If the team pushes directly to main, pull changes and never force-push. The user's local standalone demo is not the group's test environment.

## Verification and remaining checks

JavaScript syntax checks and all seven standalone validation-rule tests passed. Model smoke checks against a SQLite-compatible translation of the supplied schema checked registration, profile data, CV metadata and replacement, matching visibility, aggregate reports, and duplicate-registration rollback. These are not a live MySQL/Express end-to-end test.

When the complete application is runnable, verify valid and duplicate registration, login using Person 1's credentials, profile persistence, invalid CGPA and six sectors, PDF upload/replacement/non-PDF rejection/deadline rejection, approved vs suggested matches, administrator reports, and role access. Check complete company CV download with Person 3. Verify GitHub contribution and follow your course's academic integrity requirements.
