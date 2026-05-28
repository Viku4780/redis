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


## What redis actually is
Redis is simple:
   A very fast computer program that stores data in RAM using key → value pairs.


```
Redis = Super fast memory storage server
```

```
Client
   ↓
Express App
   ↓
Redis
   ↓ (if cache miss)
Database
```


## Key Value Model
This is redis language.

Everything revolves around:

```
KEY → VALUE
```

Think Javascript object


### Start a New Container From Your Image
```
docker run --name my-redis-container -d -p 6379:6379 your-image-name
```

### What This Command Means

- docker run: Starts a container.
- --name my-redis-container: Gives your container a friendly name.
- -d: Runs the container in the background.
- -p 6379:6379: Links your computer's port to the Docker port.
- your-image-name: The exact name you gave your image .

### How to Find Your Image Name
```
docker images
```

### How to Restart a Stopped Container

1. Find the stopped container:
```
docker ps -a
```

2. Start it again using its name
```
docker start my-redis-container
```

### Check the connection using Docker
```
docker exec -it my-redis-container redis-cli ping
```

(Note: Change my-redis-container to the actual name of your container if it is different).


### What This Command Does
- docker exec -it: Lets you talk directly to a running container.- redis-cli: Opens the Redis command tool
- ping: Asks Redis if it is awake and listening

### Alternative: Check From Your Computer
If you have redis-cli installed directly on your own computer, you can run this instead:

```
redis-cli -p 6379 ping
```


### Run this command to open the Redis terminal:
```
docker exec -it redis-cache redis-cli
```

Once you run this, your prompt will change and look something like this: 127.0.0.1:6379>

```
127.0.0.1:6379> SET name Vikrant
OK
127.0.0.1:6379> GET name
"Vikrant"
```

# In-Memory Storage
This is why redis is fast
Redis primarily stores data in: RAM

not disk

Difference:

HDD/SSD

Slower.

Need filesystem access.

Example:

Mongo:

```
Read disk
Locate file
Parse
Return
```

can take : milliseconds

Redis: 
Already in memory

so:
```
Read RAM
Return
```

often: 
```
microseconds
```

huge difference