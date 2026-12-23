# pulsecheck-frontend

Dashboard for PulseCheck, a website uptime monitor. It shows whether each monitored site is up, its response time and its past incidents.

**Status:** repository set up, application code not added yet.

## Planned scope

- React + TypeScript app, served by Nginx in a container
- CI: secret scan, lint, tests, SAST, dependency scan, image scan, SBOM, signed image pushed to GHCR
- Demo with sample data on Vercel

## Not in this repo

Kubernetes manifests, Helm charts and infrastructure code. CI publishes an image and proposes its digest to `pulsecheck-argocd`; it never deploys to the cluster directly.

## Related repositories

| Repository | Responsibility |
|---|---|
| [pulsecheck-frontend](https://github.com/abhishekpathakk/pulsecheck-frontend) | React dashboard |
| [pulsecheck-backend](https://github.com/abhishekpathakk/pulsecheck-backend) | API, worker, database migrations |
| [pulsecheck-argocd](https://github.com/abhishekpathakk/pulsecheck-argocd) | Helm charts and desired cluster state |
| [pulsecheck-terraform](https://github.com/abhishekpathakk/pulsecheck-terraform) | AWS infrastructure and server setup |
