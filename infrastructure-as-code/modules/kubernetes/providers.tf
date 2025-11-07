terraform {
  required_providers {
    grafana = {
      source  = "grafana/grafana"
      version = "~> 2.11.0"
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
  url  = "http://${var.grafana_hostname}"
  auth = "${var.grafana_admin_user}:${var.grafana_admin_password}"
}