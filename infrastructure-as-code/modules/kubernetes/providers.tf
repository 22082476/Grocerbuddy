terraform {
  required_providers {
    grafana = {
      source  = "grafana/grafana"
      version = "~> 2.11.0"
    }
    kubectl = {
      source  = "gavinbunney/kubectl"
      version = "~> 1.14"
    }
  }
}

provider "kubernetes" {
  host                   = var.kubeconfig.host
  client_certificate     = base64decode(var.kubeconfig.client_certificate)
  client_key             = base64decode(var.kubeconfig.client_key)
  cluster_ca_certificate = base64decode(var.kubeconfig.cluster_ca_certificate)
}

provider "helm" {
  kubernetes = {
    host                   = var.kubeconfig.host
    client_certificate     = base64decode(var.kubeconfig.client_certificate)
    client_key             = base64decode(var.kubeconfig.client_key)
    cluster_ca_certificate = base64decode(var.kubeconfig.cluster_ca_certificate)
  }
}

provider "grafana" {
  url  = "http://${var.grafana.hostname}"
  # url  = "http://grafana.monitoring.svc.cluster.local:3000"
  auth = "${var.grafana.admin_user}:${var.grafana.admin_password}"
}