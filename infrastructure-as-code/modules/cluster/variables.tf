variable "cloud_provider" {
  description = "Cloud provider to use (azure, aws, gcp)"
  type        = string
  default    = "azure"
}

variable "azure" {
  type = object({
    resource_group_name = string
    subscription_id = string
    aks_cluster_name    = string
    node_count          = number
    node_vm_size        = string
    dns_zone_name      = string
  })

  default = {
    resource_group_name = "rg-se-vt-s7-group7"
    subscription_id     = "fef0d2c1-7999-4146-924e-93623bc4faab"
    aks_cluster_name    = "rancher-aks"
    node_count          = 2
    node_vm_size        = "Standard_B2s"
    dns_zone_name       = "grocerbuddy.eu"
  }
}

