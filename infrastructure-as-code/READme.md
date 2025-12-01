# How to create tls certifacte

## Run followings commands

### Api
```sh
& "C:\Program Files\Certbot\bin\certbot.exe" certonly --agree-tos --manual --preferred-challenges=dns -d api.grocerbuddy.eu
```

```sh
kubectl create secret tls api-grocerbuddy-tls --namespace=grocerbuddy --cert=C:\Certbot\live\api.grocerbuddy.eu\fullchain.pem --key= C:\Certbot\live\api.grocerbuddy.eu\privkey.pem
```
### Frontend
```sh
& "C:\Program Files\Certbot\bin\certbot.exe" certonly --agree-tos --manual --preferred-challenges=dns -d grocerbuddy.eu
```

```sh
kubectl create secret tlskubectl create secret tls api-grocerbuddy-tls --namespace=grocerbuddy --cert=C:\Certbot\live\api.grocerbuddy.eu\fullchain.pem --key=C:\Certbot\live\api.grocerbuddy.eu\privkey.pem api-grocerbuddy-tls --namespace=grocerbuddy --cert=C:\Certbot\live\api.grocerbuddy.eu\fullchain.pem --key= C:\Certbot\live\api.grocerbuddy.eu\privkey.pem
```