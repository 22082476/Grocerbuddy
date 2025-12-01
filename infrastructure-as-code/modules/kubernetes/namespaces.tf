resource "kubernetes_namespace" "cattle_system" {
  metadata {
    name = "cattle-system"
    }
  }

resource "kubernetes_namespace" "grocerbuddy" {
  metadata {
    name = var.namespace.prod
    }
  }

resource "kubernetes_namespace" "grocerbuddy_testing" {
  metadata {
    name = var.namespace.testing
    }
  }

resource "kubernetes_namespace" "grocerbuddy_acceptance" {
  metadata {
    name = var.namespace.acceptance
    }
  }

resource "kubernetes_namespace" "monitoring" {
  metadata {
    name = "monitoring"
    }
  }

resource "kubernetes_namespace" "traefik" {
  metadata {
    name = "traefik"
    }
  }