resource "kubernetes_deployment_v1" "backend" {
  metadata {
    name      = "grocerbuddy-backend"
    namespace = var.namespace.prod
    labels = {
      app = "grocerbuddy-backend"
    }
  }

  spec {
    replicas = 1

    selector {
      match_labels = {
        app = "grocerbuddy-backend"
      }
    }

    template {
      metadata {
        labels = {
          app = "grocerbuddy-backend"
        }
      }

      spec {
        image_pull_secrets {
          name = "dockerhub-pull-secret"
        }

        container {
          name  = "grocerbuddy-backend"
          image = var.backend.image.prod
          image_pull_policy = "Always"
          command = ["/bin/sh", "-c", "dotnet watch run --urls http://0.0.0.0:4000"]

          port {
            container_port = 4000
          }
        }
      }
    }
  }
}

resource "kubernetes_deployment_v1" "frontend" {
  metadata {
    name      = "grocerbuddy-frontend"
    namespace = var.namespace.prod
    labels = {
      app = "grocerbuddy-frontend"
    }
  }

  spec {
    replicas = 1

    selector {
      match_labels = {
        app = "grocerbuddy-frontend"
      }
    }

    template {
      metadata {
        labels = {
          app = "grocerbuddy-frontend"
        }
      }

      spec {
        image_pull_secrets {
          name = "dockerhub-pull-secret"
        }

        container {
          name  = "grocerbuddy-frontend"
          image = var.frontend.image.prod
          image_pull_policy = "Always"

          port {
            container_port = 80
          }
        }
      }
    }
  }
}

resource "kubernetes_deployment_v1" "backend_testing" {
  metadata {
    name      = "grocerbuddy-backend-testing"
    namespace = var.namespace.testing
    labels = {
      app = "grocerbuddy-backend-testing"
    }
  }

  spec {
    replicas = 1

    selector {
      match_labels = {
        app = "grocerbuddy-backend-testing"
      }
    }

    template {
      metadata {
        labels = {
          app = "grocerbuddy-backend-testing"
        }
      }

      spec {
        image_pull_secrets {
          name = "dockerhub-pull-secret"
        }

        container {
          name  = "grocerbuddy-backend-testing"
          image = var.backend.image.testing
          image_pull_policy = "Always"
          command = ["/bin/sh", "-c", "dotnet watch run --urls http://0.0.0.0:4000"]
          port {
            container_port = 4000
          }
        }
      }
    }
  }
}

resource "kubernetes_deployment_v1" "frontend_testing" {
  metadata {
    name      = "grocerbuddy-frontend-testing"
    namespace = var.namespace.testing
    labels = {
      app = "grocerbuddy-frontend-testing"
    }
  }

  spec {
    replicas = 1

    selector {
      match_labels = {
        app = "grocerbuddy-frontend-testing"
      }
    }

    template {
      metadata {
        labels = {
          app = "grocerbuddy-frontend-testing"
        }
      }

      spec {
        image_pull_secrets {
          name = "dockerhub-pull-secret"
        }

        container {
          name  = "grocerbuddy-frontend-testing"
          image = var.frontend.image.testing
          image_pull_policy = "Always"

          port {
            container_port = 80
          }
        }
      }
    }
  }
}

resource "kubernetes_deployment_v1" "backend_acceptance" {
  metadata {
    name      = "grocerbuddy-backend-acceptance"
    namespace = var.namespace.acceptance
    labels = {
      app = "grocerbuddy-backend-acceptance"
    }
  }

  spec {
    replicas = 1

    selector {
      match_labels = {
        app = "grocerbuddy-backend-acceptance"
      }
    }

    template {
      metadata {
        labels = {
          app = "grocerbuddy-backend-acceptance"
        }
      }

      spec {
        image_pull_secrets {
          name = "dockerhub-pull-secret"
        }

        container {
          name  = "grocerbuddy-backend-acceptance"
          image = var.backend.image.acceptance
          image_pull_policy = "Always"
          command = ["/bin/sh", "-c", "dotnet watch run --urls http://0.0.0.0:4000"]
          port {
            container_port = 4000
          }
        }
      }
    }
  }
}

resource "kubernetes_deployment_v1" "frontend_acceptance" {
  metadata {
    name      = "grocerbuddy-frontend-acceptance"
    namespace = var.namespace.acceptance
    labels = {
      app = "grocerbuddy-frontend-acceptance"
    }
  }

  spec {
    replicas = 1

    selector {
      match_labels = {
        app = "grocerbuddy-frontend-acceptance"
      }
    }

    template {
      metadata {
        labels = {
          app = "grocerbuddy-frontend-acceptance"
        }
      }

      spec {
        image_pull_secrets {
          name = "dockerhub-pull-secret"
        }

        container {
          name  = "grocerbuddy-frontend-acceptance"
          image = var.frontend.image.acceptance
          image_pull_policy = "Always"

          port {
            container_port = 80
          }
        }
      }
    }
  }
}