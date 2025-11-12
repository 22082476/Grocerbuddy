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

variable "backend_hostname" { 
    default = "api.grocerbuddy.eu" 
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

variable "discord_webhook_url" {
  description = "Discord webhook URL for alerts"
  type        = string
  default     = "https://discord.com/api/webhooks/1437794725385211966/kN0W10AEbTLc4J8z6AZJl2P37o3SjLID_cXTpDs8ZFVlkUwwUP_W9VYWo8wym5p-0qsb"
  sensitive   = true
}