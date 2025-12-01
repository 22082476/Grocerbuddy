provider "azurerm" {
  features {}
  subscription_id = var.azure.subscription_id
  skip_provider_registration = true
}

data "azurerm_resource_group" "rg" {
  count = var.cloud_provider == "azure" ? 1 : 0
  name  = var.azure.resource_group_name
}

resource "azurerm_kubernetes_cluster" "aks" {
  count               = var.cloud_provider == "azure" ? 1 : 0
  name                = var.azure.aks_cluster_name
  location            = data.azurerm_resource_group.rg[0].location
  resource_group_name = data.azurerm_resource_group.rg[0].name
  dns_prefix          = var.azure.aks_cluster_name

  default_node_pool {
    name       = "agentpool"
    node_count = var.azure.node_count
    vm_size    = var.azure.node_vm_size
  }

  identity {
    type = "SystemAssigned"
  }
}

resource "azurerm_dns_zone" "zone" {
  name                = var.azure.dns_zone_name
  resource_group_name = var.azure.resource_group_name
}