variable "kubeconfig" {
  description = "Kubeconfig object from cluster module"
  type = object({
    host                   = string
    client_certificate     = string
    client_key             = string
    cluster_ca_certificate = string
  })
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

variable "grafana_hostname" { 
    default = "monitoring.grocerbuddy.eu" 
}

variable "grafana_admin_user" {
  description = "Admin user for Grafana"
  type        = string
  default     = "admin"
}

variable "grafana_admin_password" {
  description = "Admin password for Grafana"
  type        = string
  default     = "Admin@123"
  sensitive   = true
}