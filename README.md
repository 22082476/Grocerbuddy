# GrocerBuddy

Simple, end-to-end grocery assistant with a web app, API, and supporting infrastructure. This repository groups the app, services, and deployment assets in one place for easy development and release.

## What I Own Most
**I mainly worked on the Infrastructure as Code (IaC) and CI/CD pipelines.** Expect the strongest activity and changes under:
- `infrastructure-as-code/`
- `*-pipeline*.yml`

## Repo Layout
- `grocer-buddy-app/` - Frontend application
- `GrocerBuddyApi/` - Backend API service
- `GrocerBuddy.Specs/` - Specs and tests
- `infrastructure-as-code/` - IaC definitions
- `docker-compose.yml` - Local multi-service setup voor Development

## Pipelines
Pipeline definitions live at the repo root (frontend, backend, IaC, and quality gates). They cover:
- Build and publish for frontend and backend
- IaC deployment
- SonarQube analysis

## Why Kubernetes + Rancher
We chose Kubernetes with Rancher to stay cloud-provider independent and keep tighter control over hosting costs. Rancher gives a consistent control plane across providers, while Kubernetes keeps workloads portable and avoids lock-in. Terraform IaC manages our hosting infrastructure as code instead of manual configuration, making environments repeatable and auditable.

```mermaid
graph TD
    subgraph IaC_Pipeline
        A[Azure Pipeline] --> B[Terraform Scripts]
        B --> C[Rancher Managed Kubernetes Cluster]
    end

    subgraph CI_CD_Pipeline
        D[Azure Pipeline] --> E[Build Docker Images]
        E --> F[Push to DockerHub]
        F --> C
    end

    C --> G[Deploy Frontend Pods]
    C --> H[Deploy Backend Pods]
    C --> I[Grafana Dashboard for Monitoring]
```
