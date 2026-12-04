# Security

Cejel reads a repository and writes a certificate about it. Scoring makes no network calls: no telemetry, no model call, no signup. That holds for `cejel scan`, the GitHub Action's scoring step and the `cejel-mcp` server over stdio ([What "offline" means here](README.md#what-offline-means-here)). Its only subprocess is your local `git`, called with fixed arguments and never through a shell, with a timeout, an output limit, and prompts and network transports turned off. A way to make a scan send anything over the network, run any program other than `git`, or reach a shell or the network through `git` is a security issue.

Cejel writes only its own output: the CLI writes its report, certificate and badge to `.cejel/` (or the directory `--out` names), and the MCP server writes no files. It changes no other file in the repository it scans. A way to make it write anywhere else is a security issue.

A certificate is an assertion. Cejel is meant to abstain rather than guess: a repository it cannot read well enough is "Unrated" or "Insufficient", never a numeric score. A way to make a certificate assert something it did not read, for example a score for evidence that was never scanned, or a result for a commit other than the one scanned, is a security issue.

Cejel reports a committed secret by where it is and what shape it has, never by its value ("value redacted; length 20"). Credential-shaped text in findings it ingests from other scanners is replaced with `[redacted: ...]` before it reaches a report ([`docs/input-binding.md`](docs/input-binding.md)). A way to get a secret's value into a report, certificate, badge or the terminal is a security issue.

Barg Labs also runs an authenticated remote MCP endpoint for invited clients. It refuses every request without a valid bearer token, writes uploaded files to a temporary directory that is deleted after the scan, and never logs the token. A way past the token, or to read another client's upload, is a security issue.

Cejel scores engineering-trust signals; it does not claim to find defects or prove code safe. A vulnerability in a repository that Cejel scanned and did not flag is not a Cejel vulnerability. Neither is a rubric criterion that a repository can satisfy without the practice it stands for: report that as an ordinary issue, since the rubric is public.

## Reporting a vulnerability

Use GitHub's private vulnerability reporting on this repository: the **Security** tab, then **Report a vulnerability**. Please do not open a public issue for a security problem.

Include:
- the Cejel version or commit, and how you ran it (CLI, binary, Docker image, GitHub Action, MCP server);
- the command, workflow or request you ran;
- what you expected;
- what happened.

Remove any token or credential from logs and repositories before you send them.

For a privacy question about the remote endpoint, or to ask for your data to be deleted, write to legal@barglabs.ai.

## Supported versions

Only the latest release receives fixes.
