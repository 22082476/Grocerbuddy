resource "kubernetes_deployment" "postgres" {
  
  metadata {
    name      = "postgres-db"
    namespace = var.namespace.prod
    labels = {
      app = "postgres-db"
    }
  }

  spec {
    replicas = 1

    selector {
      match_labels = {
        app = "postgres-db"
      }
    }

    template {
      metadata {
        labels = {
          app = "postgres-db"
        }
      }

      spec {
        container {
          name  = "postgres"
          image = "postgres:15-alpine"

          port {
            container_port = 5432
            name          = "postgres"
          }

          env {
            name  = "POSTGRES_DB"
            value = var.database.name
          }

          env {
            name  = "POSTGRES_USER"
            value = var.database.username
          }

          env {
            name  = "POSTGRES_PASSWORD"
            value = var.database.password
          }

          env {
            name  = "PGDATA"
            value = "/data/pgdata"
          }

          volume_mount {
            name       = "postgres-storage"
            mount_path = "/data"
          }

          resources {
            requests = {
              cpu    = "250m"
              memory = "256Mi"
            }
            limits = {
              cpu    = "1000m"
              memory = "1Gi"
            }
          }

          liveness_probe {
            exec {
              command = ["pg_isready", "-U", var.database.username]
            }
            initial_delay_seconds = 30
            period_seconds        = 10
            timeout_seconds       = 5
            failure_threshold     = 3
          }

          readiness_probe {
            exec {
              command = ["pg_isready", "-U", var.database.username]
            }
            initial_delay_seconds = 5
            period_seconds        = 10
            timeout_seconds       = 5
            failure_threshold     = 3
          }
        }

        volume {
          name = "postgres-storage"
          persistent_volume_claim {
            claim_name = "postgres-pvc"
          }
        }
      }
    }
  }
}

# Service to expose PostgreSQL within the cluster
resource "kubernetes_service" "postgres" {
  metadata {
    name      = "postgres-service"
    namespace = var.namespace.prod
    labels = {
      app = "postgres-db"
    }
  }

  spec {
    selector = {
      app = "postgres-db"
    }

    port {
      port        = 5432
      target_port = 5432
      protocol    = "TCP"
      name        = "postgres"
    }

    type = "ClusterIP"
  }
}
