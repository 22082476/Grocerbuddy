terraform {
  required_providers {
    docker = {
      source  = "kreuzwerker/docker"
      version = "~> 3.0"
    }
  }
}

provider "azurerm" {
  features {}
  subscription_id = var.subscription_id
  skip_provider_registration = true
}

# Reference existing Resource Group
data "azurerm_resource_group" "rg" {
  name = var.resource_group_name
}

# AKS Cluster
resource "azurerm_kubernetes_cluster" "aks" {
  name                = var.aks_cluster_name
  location            = data.azurerm_resource_group.rg.location
  resource_group_name = data.azurerm_resource_group.rg.name
  dns_prefix          = var.aks_cluster_name

  default_node_pool {
    name       = "agentpool"
    node_count = var.node_count
    vm_size    = var.node_vm_size
  }

  identity {
    type = "SystemAssigned"
  }

  lifecycle {
    prevent_destroy = true
  }
}

# Kubernetes provider (connect to AKS)
provider "kubernetes" {
  host                   = azurerm_kubernetes_cluster.aks.kube_config[0].host
  client_certificate     = base64decode(azurerm_kubernetes_cluster.aks.kube_config[0].client_certificate)
  client_key             = base64decode(azurerm_kubernetes_cluster.aks.kube_config[0].client_key)
  cluster_ca_certificate = base64decode(azurerm_kubernetes_cluster.aks.kube_config[0].cluster_ca_certificate)
}

# Helm provider
provider "helm" {
  kubernetes = {
    host                   = azurerm_kubernetes_cluster.aks.kube_config[0].host
    client_certificate     = base64decode(azurerm_kubernetes_cluster.aks.kube_config[0].client_certificate)
    client_key             = base64decode(azurerm_kubernetes_cluster.aks.kube_config[0].client_key)
    cluster_ca_certificate = base64decode(azurerm_kubernetes_cluster.aks.kube_config[0].cluster_ca_certificate)
  }
}

# Create namespace for Rancher
resource "kubernetes_namespace" "cattle_system" {
  metadata {
    name = "cattle-system"
  }

  lifecycle {
    prevent_destroy = true
  }
}

resource "kubernetes_namespace" "grocerbuddy" {
  metadata {
    name = var.namespace_name
  }

  lifecycle {
    prevent_destroy = true
  }
}

# Add Rancher Helm chart
resource "helm_release" "rancher" {
  name       = "rancher"
  namespace  = kubernetes_namespace.cattle_system.metadata[0].name
  repository = "https://releases.rancher.com/server-charts/latest"
  chart      = "rancher"

  set = [
    {
      name  = "hostname"
      value = var.rancher_hostname
    },
    {
      name  = "replicas"
      value = 2
    },
    {
      name  = "bootstrapPassword"
      value = var.rancher_admin_password
    },
    {
      name  = "ingress.tls.source"
      value = "auto"
    },
    {
      name  = "service.type"
      value = "LoadBalancer"
    }
  ]
}

resource "kubernetes_deployment" "frontend" {
  metadata {
    name      = "grocerbuddy-frontend"
    namespace = var.namespace_name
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
          image = var.frontend_image
          port {
            container_port = 80
          }
        }
      }
    }
  }
}

resource "kubernetes_deployment" "backend" {
  metadata {
    name      = "grocerbuddy-backend"
    namespace = var.namespace_name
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
        # Use Docker Hub token secret for private images
        image_pull_secrets {
          name = "dockerhub-pull-secret"
        }

        container {
          name  = "grocerbuddy-backend"
          image = var.backend_image
          command = ["/bin/sh", "-c", "dotnet watch run --urls http://0.0.0.0:4000"]
          port {
            container_port = 4000
          }
        }
      }
    }
  }
}

resource "kubernetes_service" "backend" {
  metadata {
    name      = "backend-service"
    namespace = var.namespace_name
  }

  spec {
    selector = {
      app = kubernetes_deployment.backend.spec[0].template[0].metadata[0].labels.app
    }

    port {
      port        = 4000
      target_port = 4000
    }

    type = "ClusterIP"
  }
}

resource "kubernetes_service" "frontend" {
  metadata {
    name      = "frontend-service"
    namespace = var.namespace_name
  }

  spec {
    selector = {
      app = kubernetes_deployment.frontend.spec[0].template[0].metadata[0].labels.app
    }

    port {
      port        = 80
      target_port = 80
    }

    type = "LoadBalancer"
  }
}


resource "kubernetes_ingress_v1" "frontend" {
  metadata {
    name      = "frontend-ingress"
    namespace = var.namespace_name

    annotations = {
      "kubernetes.io/ingress.class"                = "nginx"
      "nginx.ingress.kubernetes.io/rewrite-target" = "/"
    }
  }

  spec {
    rule {
      host = var.frontend_hostname
      http {
        path {
          path      = "/"
          path_type = "Prefix"

          backend {
            service {
              name = kubernetes_service.frontend.metadata[0].name
              port {
                number = 80
              }
            }
          }
        }
      }
    }
  }
}