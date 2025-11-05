output "kubeconfig" {
  value = {
    host                   = azurerm_kubernetes_cluster.aks[0].kube_config[0].host
    client_certificate     = azurerm_kubernetes_cluster.aks[0].kube_config[0].client_certificate
    client_key             = azurerm_kubernetes_cluster.aks[0].kube_config[0].client_key
    cluster_ca_certificate = azurerm_kubernetes_cluster.aks[0].kube_config[0].cluster_ca_certificate
  }
}
