till now i have tested 

```
http://localhost:3000/users/1
```

this is making me wait min 3sec for the response because we have manually set the timeout this way to see the pain point of how redis improves performance


### now i am going to learn 

# Cache Aside Pattern
```
Request
↓
Express
↓
Redis
↓ hit → response
↓ miss
Mock DB
↓
Save Redis
↓
Response
```



# ADD TTL

without TTL: Cache remembers forever

Risk: stale data

With TTL: Cache refreshes periodically