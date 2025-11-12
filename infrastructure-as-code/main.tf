module "cluster" {
  source         = "./modules/cluster"
  cloud_provider = var.cloud_provider

  # aks_cluster_name     = var.aks_cluster_name
  # node_count           = var.node_count
  # node_vm_size         = var.node_vm_size
}

module "kubernetes" {
  source     = "./modules/kubernetes"
  kubeconfig = module.cluster.kubeconfig

  # namespace        = var.namespace
  # frontend_image   = var.frontend_image
  # backend_image    = var.backend_image
  # rancher_hostname = var.rancher_hostname
  # rancher_admin_password = var.rancher_admin_password
  # frontend_hostname = var.frontend_hostname
}
