variable "cloud_provider" {
  description = "Cloud provider to use (azure, aws, gcp)"
  type        = string
  default    = "azure"
}

variable "resource_group_name" {
  default = "rg-se-vt-s7-group7"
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

variable "subscription_id" {
  default = "fef0d2c1-7999-4146-924e-93623bc4faab"
}