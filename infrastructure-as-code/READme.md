# How to create tls certifacte

## Run followings commands

### Api
```sh
& "C:\Program Files\Certbot\bin\certbot.exe" certonly --agree-tos --manual --preferred-challenges=dns -d api.grocerbuddy.eu
```

```sh
kubectl create secret tls api-grocerbuddy-tls `
  --namespace grocerbuddy `
  --cert "C:\Certbot\live\api.grocerbuddy.eu\fullchain.pem" `
  --key  "C:\Certbot\live\api.grocerbuddy.eu\privkey.pem"
```
### Frontend
.eu\fullchain.pem --key= C:\Certbot\live\api.grocerbuddy.eu\privkey.pem
``````sh
& "C:\Program Files\Certbot\bin\certbot.exe" certonly --agree-tos --manual --preferred-challenges=dns -d grocerbuddy.eu -d www.grocerbuddy.eu
```

```sh
kubectl create secret tls grocerbuddy-tls `
  --namespace=grocerbuddy `
  --cert="C:\Certbot\live\grocerbuddy.eu\fullchain.pem" `
  --key="C:\Certbot\live\grocerbuddy.eu\privkey.pem"
```