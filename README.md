# pulsecheck-frontend

Dashboard for PulseCheck, a website uptime monitor. It shows whether each monitored site is up, its response time and its past incidents.

**Status:** first version, connected to `pulsecheck-backend`.

## Run locally

Needs Node.js 24.

```sh
npm ci
npm run dev    # http://127.0.0.1:5173, needs the backend on port 3000
VITE_DEMO=true npm run dev    # sample data, no backend
npm test
npm run build
```

All data access goes through `src/data/api.ts`. In development, Vite forwards `/api` to the backend.

## Scope

- React + TypeScript app, served by Nginx in a container
- CI in GitHub Actions, described below
- Planned: demo with sample data on Vercel

## CI pipeline

| Stage | Tool | Fails when |
|---|---|---|
| Secret scan | Gitleaks | Any secret is found in the Git history |
| Tests and code quality | Vitest, SonarQube Cloud | A test or the quality gate fails |
| SAST | CodeQL, Semgrep | Semgrep has a finding; CodeQL reports to the Security tab |
| Dependency scan | OWASP Dependency-Check | A dependency has a CVSS score of 7 or more |
| Dockerfile lint | Hadolint | A rule is broken |
| Image scan | Trivy | A HIGH or CRITICAL vulnerability has a fix |
| Running container scan | OWASP ZAP baseline | A required security header is missing |
| SBOM | Syft | |
| Publish (main only) | Amazon ECR, Cosign | |
| Deploy (main only) | Commits the image digest to `pulsecheck-argocd` | |

The first five scans run in parallel. The image is built only after they pass, and the exact image that was scanned is the one pushed. GitHub signs in to AWS through OIDC, so no AWS keys are stored.

SonarQube needs a `SONAR_TOKEN` repository secret. Without it, that step is skipped with a warning.

## Not in this repo

Kubernetes manifests, Helm charts and infrastructure code. CI publishes an image; deployment is defined in `pulsecheck-argocd`. CI never deploys to the cluster directly.

## Related repositories

| Repository | Responsibility |
|---|---|
| [pulsecheck-frontend](https://github.com/abhishekpathakk/pulsecheck-frontend) | React dashboard |
| [pulsecheck-backend](https://github.com/abhishekpathakk/pulsecheck-backend) | API, worker, database migrations |
| [pulsecheck-argocd](https://github.com/abhishekpathakk/pulsecheck-argocd) | Helm charts and desired cluster state |
| [pulsecheck-terraform](https://github.com/abhishekpathakk/pulsecheck-terraform) | AWS infrastructure and server setup |
