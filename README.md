# GrocerBuddy

Simple, end-to-end grocery assistant with a web app, API, and supporting infrastructure. This repository groups the app, services, and deployment assets in one place for easy development and release.

## Project Value
GrocerBuddy is a community-driven grocery support platform that connects people who need help with groceries to local volunteers. It makes it easy to request a grocery run, help a neighbor while shopping, and build local connections while reducing the carbon footprint through shared trips.

## My Contribution
**I mainly worked on the Infrastructure as Code (IaC) and CI/CD pipelines.** Expect the strongest activity and changes under:
- `infrastructure-as-code/`
- `*-pipeline*.yml`

## Project Techstack
- **Frontend:** <img alt="Next.js" height="18" src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nextjs/nextjs-original.svg"> Next.js + <img alt="React" height="18" src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg"> React 19 + <img alt="Tailwind CSS" height="18" src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/tailwindcss/tailwindcss-original.svg"> Tailwind CSS + <img alt="CSS3" height="18" src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/css3/css3-original.svg"> CSS
- **Backend:** <img alt=".NET" height="18" src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/dotnetcore/dotnetcore-original.svg"> ASP.NET Core (.NET 9) + <img alt="C#" height="18" src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/csharp/csharp-original.svg"> C#
- **Data:** <img alt="PostgreSQL" height="18" src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postgresql/postgresql-original.svg"> PostgreSQL
- **Containers:** <img alt="Docker" height="18" src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/docker/docker-original.svg"> Docker + DockerHub
- **Orchestration:** <img alt="Kubernetes" height="18" src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/kubernetes/kubernetes-plain.svg"> Kubernetes + Rancher
- **IaC:** <img alt="Terraform" height="18" src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/terraform/terraform-original.svg"> Terraform
- **CI/CD:** <img alt="Azure" height="18" src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/azure/azure-original.svg"> Azure Pipelines
- **Monitoring:** <img alt="Grafana" height="18" src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/grafana/grafana-original.svg"> Grafana + <img alt="Prometheus" height="18" src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/prometheus/prometheus-original.svg"> Prometheus + <img alt="Loki" height="18" src="https://raw.githubusercontent.com/grafana/loki/main/docs/sources/logo.png"> Loki
- **Testing:** <img alt="Jest" height="18" src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/jest/jest-plain.svg"> Jest, xUnit, SpecFlow, Playwright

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
Environment flow:
- Unstable: push to `main`
- Acceptance: git tag `0.0.0-pre`
- Production: git tag `0.0.0`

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
