# terraform {
#   required_providers {
#     docker = {
#       source  = "kreuzwerker/docker"
#       version = "~> 3.0"
#     }
#   }
# }

# provider "azurerm" {
#   features {}
#   subscription_id = var.subscription_id
#   skip_provider_registration = true
# }

# data "azurerm_resource_group" "rg" {
#   name = var.resource_group_name
# }

# resource "azurerm_kubernetes_cluster" "aks" {
#   name                = var.aks_cluster_name
#   location            = data.azurerm_resource_group.rg.location
#   resource_group_name = data.azurerm_resource_group.rg.name
#   dns_prefix          = var.aks_cluster_name

#   default_node_pool {
#     name       = "agentpool"
#     node_count = var.node_count
#     vm_size    = var.node_vm_size
#   }

#   identity {
#     type = "SystemAssigned"
#   }

#   lifecycle {
#     prevent_destroy = true
#   }
# }

# provider "kubernetes" {
#   host                   = azurerm_kubernetes_cluster.aks.kube_config[0].host
#   client_certificate     = base64decode(azurerm_kubernetes_cluster.aks.kube_config[0].client_certificate)
#   client_key             = base64decode(azurerm_kubernetes_cluster.aks.kube_config[0].client_key)
#   cluster_ca_certificate = base64decode(azurerm_kubernetes_cluster.aks.kube_config[0].cluster_ca_certificate)
# }

# provider "helm" {
#   kubernetes = {
#     host                   = azurerm_kubernetes_cluster.aks.kube_config[0].host
#     client_certificate     = base64decode(azurerm_kubernetes_cluster.aks.kube_config[0].client_certificate)
#     client_key             = base64decode(azurerm_kubernetes_cluster.aks.kube_config[0].client_key)
#     cluster_ca_certificate = base64decode(azurerm_kubernetes_cluster.aks.kube_config[0].cluster_ca_certificate)
#   }
# }

# resource "kubernetes_manifest" "cattle_system" {
#   manifest = {
#     apiVersion = "v1"
#     kind       = "Namespace"
#     metadata = {
#       name = "cattle-system"
#     }

#     lifecycle {
#     prevent_destroy = true
#   }
#   }
# }

# resource "kubernetes_manifest" "grocerbuddy" {
#   manifest = {
#     apiVersion = "v1"
#     kind       = "Namespace"
#     metadata = {
#       name = var.namespace_name
#     }

#     lifecycle {
#     prevent_destroy = true
#   }
#   }
# }

# resource "helm_release" "rancher" {
#   name       = "rancher"
#   namespace  = kubernetes_manifest.cattle_system.manifest["metadata"]["name"]
#   repository = "https://releases.rancher.com/server-charts/latest"
#   chart      = "rancher"

#   set = [
#     {
#       name  = "hostname"
#       value = var.rancher_hostname
#     },
#     {
#       name  = "replicas"
#       value = 2
#     },
#     {
#       name  = "bootstrapPassword"
#       value = var.rancher_admin_password
#     },
#     {
#       name  = "ingress.tls.source"
#       value = "auto"
#     },
#     {
#       name  = "service.type"
#       value = "LoadBalancer"
#     }
#   ]
# }

# resource "kubernetes_manifest" "backend" {
#   manifest = {
#     apiVersion = "apps/v1"
#     kind       = "Deployment"
#     metadata = {
#       name      = "grocerbuddy-backend"
#       namespace = var.namespace_name
#       labels = { app = "grocerbuddy-backend" }
#     }
#     spec = {
#       replicas = 1
#       selector = { matchLabels = { app = "grocerbuddy-backend" } }
#       template = {
#         metadata = { labels = { app = "grocerbuddy-backend" } }
#         spec = {
#           imagePullSecrets = [ { name = "dockerhub-pull-secret" } ]
#           containers = [
#             {
#               name    = "grocerbuddy-backend"
#               image   = var.backend_image
#               command = ["/bin/sh","-c","dotnet watch run --urls http://0.0.0.0:4000"]
#               ports   = [ { containerPort = 4000 } ]
#             }
#           ]
#         }
#       }
#     }
#   }
# }

# resource "kubernetes_manifest" "frontend" {
#   manifest = {
#     apiVersion = "apps/v1"
#     kind       = "Deployment"
#     metadata = {
#       name      = "grocerbuddy-frontend"
#       namespace = var.namespace_name
#       labels    = { app = "grocerbuddy-frontend" }
#     }
#     spec = {
#       replicas = 1
#       selector = { matchLabels = { app = "grocerbuddy-frontend" } }
#       template = {
#         metadata = { labels = { app = "grocerbuddy-frontend" } }
#         spec = {
#           imagePullSecrets = [ { name = "dockerhub-pull-secret" } ]
#           containers = [
#             {
#               name  = "grocerbuddy-frontend"
#               image = var.frontend_image
#               ports = [ { containerPort = 80 } ]
#             }
#           ]
#         }
#       }
#     }
#   }
# }

# resource "kubernetes_manifest" "backend_service" {
#   manifest = {
#     apiVersion = "v1"
#     kind       = "Service"
#     metadata = { name = "backend-service", namespace = var.namespace_name }
#     spec = {
#       type     = "ClusterIP"
#       selector = { app = "grocerbuddy-backend" }
#       ports    = [ { port = 4000, targetPort = 4000 } ]
#     }
#   }
# }

# resource "kubernetes_manifest" "frontend_service" {
#   manifest = {
#     apiVersion = "v1"
#     kind       = "Service"
#     metadata = { name = "frontend-service", namespace = var.namespace_name }
#     spec = {
#       type     = "LoadBalancer"
#       selector = { app = "grocerbuddy-frontend" }
#       ports    = [ { port = 80, targetPort = 80 } ]
#     }
#   }
# }

# resource "kubernetes_manifest" "frontend_ingress" {
#   manifest = {
#     apiVersion = "networking.k8s.io/v1"
#     kind       = "Ingress"
#     metadata = {
#       name      = "frontend-ingress"
#       namespace = var.namespace_name
#       annotations = {
#         "kubernetes.io/ingress.class"                = "nginx"
#         "nginx.ingress.kubernetes.io/rewrite-target" = "/"
#       }
#     }
#     spec = {
#       rules = [
#         {
#           host = var.frontend_hostname
#           http = {
#             paths = [
#               {
#                 path     = "/"
#                 pathType = "Prefix"
#                 backend = {
#                   service = { name = "frontend-service", port = { number = 80 } }
#                 }
#               }
#             ]
#           }
#         }
#       ]
#     }
#   }
# }
