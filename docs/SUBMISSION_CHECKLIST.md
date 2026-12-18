# Before GitHub submission

1. Run the app on your computer or university server using the README instructions.
2. Complete every row in `docs/expenseflow_spec.xlsx`:
   - Replace `NOT EXECUTED` in Actual result with what you observed.
   - Change `NOT RUN` to PASS or FAIL only after executing the test.
3. Record a demo video. Show the normal flow and invalid-input response. Explain that concurrency safety and rollback are not implemented in this JSON version.
4. Upload the video as Unlisted on YouTube or shareable on Google Drive.
5. Replace the demo video and repository placeholders in `README.md` and the report appendix.
6. Create a GitHub repository and push this project folder.
7. Add `mingi.kyung@gmail.com` as a collaborator.
8. Check that `expenses.json`, `.venv`, passwords, and private information are not committed.

## Important accuracy note
This version has JSON file storage, not PostgreSQL. The professor's instructions explicitly allow deleting database-only `[DB]` items when no database is used. Do not add fake SQL, ERD, concurrency, or rollback evidence. If the instructor expects the concurrent-transaction and rollback demonstrations as mandatory for every project, ask whether a JSON-only project is acceptable or whether you should migrate storage to a database.
