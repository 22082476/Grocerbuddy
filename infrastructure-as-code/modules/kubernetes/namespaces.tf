resource "kubernetes_namespace_v1" "cattle_system" {
  metadata {
    name = "cattle-system"
    }
  }

resource "kubernetes_namespace_v1" "grocerbuddy" {
  metadata {
    name = var.namespace.prod
    }
  }

resource "kubernetes_namespace_v1" "grocerbuddy_testing" {
  metadata {
    name = var.namespace.testing
    }
  }

resource "kubernetes_namespace_v1" "grocerbuddy_acceptance" {
  metadata {
    name = var.namespace.acceptance
    }
  }

resource "kubernetes_namespace_v1" "monitoring" {
  metadata {
    name = "monitoring"
    }
  }

resource "kubernetes_namespace_v1" "traefik" {
  metadata {
    name = "traefik"
    }
  }