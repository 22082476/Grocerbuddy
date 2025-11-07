resource "kubernetes_namespace" "cattle_system" {
  metadata {
    name = "cattle-system"
    }
  }

resource "kubernetes_namespace" "grocerbuddy" {
  metadata {
    name = var.namespace
    }
  }

resource "kubernetes_namespace" "monitoring" {
  metadata {
    name = "monitoring"
    }
  }

