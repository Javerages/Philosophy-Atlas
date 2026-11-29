# Secret handling

- Keep real API keys, passwords, access tokens, private keys, and credentials out of source, examples, generated assets, tests, logs, and Git history. Replace values with clear placeholders in anything shared. Encoding or partially masking a real value does not make it safe to commit.
- Store local secrets in an ignored environment file. Use server-side deployment secrets for hosted apps. Never embed a secret in browser code or generated client assets.
- Before every commit or push, check staged files and any commits being pushed for secrets. Use a secret scanner when available and review credential-related configuration and generated files. Report findings by path and credential type without exposing the value.
- If a real credential is found, stop the commit or push and remove the value from the affected files. If the credential was already committed or shared, flag it for revocation or rotation and resolve the affected history before pushing. Get approval before rewriting shared history.
