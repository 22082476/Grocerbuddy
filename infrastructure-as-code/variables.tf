variable "cloud_provider" {
  description = "Choose cloud provider: azure, aws, gcp"
  default     = "azure"
}

variable "aks_cluster_name" {
  default = "rancher-aks"
}

variable "node_count" {
  default = 2
}

variable "node_vm_size" {
  default = "Standard_B2s"
}

variable "rancher_hostname" {
  default = "hosting.grocerbuddy.eu"
}

variable "rancher_admin_password" {
  default = "Admin@123"
}

variable "frontend_image" {
  default = "thom03/grocerbuddy-frontend:stable"
}

variable "backend_image" {
  default = "thom03/grocerbuddy-backend:stable"
}

variable "namespace" {
    default = "grocerbuddy"
}


variable "frontend_hostname" { 
    default = "grocerbuddy.eu" 
    }