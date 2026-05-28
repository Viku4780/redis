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


# Redis server lifecycle
Redis is : separate server process

not npm package storage

### Process 1
Redis server

```
redis-server
```

---

### Process 2
Node app

```
node server.js
```

separate programs

```
Node App  ←TCP→ Redis Server
```


- When you run: docker exec -it redis-cache redis-cli ping
  - What happens: You are telling Windows to open Docker, jump inside the redis-cache container, and use the redis-cli tool that is built inside it.

- When you run: redis-cli ping
  - What happens: PowerShell looks for a file named redis-cli.exe    directly on your Windows hard drive. Since it cannot find it, it fails.



## How to Make redis-cli Work Directly in PowerShell

### Option 1: Create a Shortcut (Easiest)
You can create an alias (a shortcut) in PowerShell so that typing redis-cli automatically runs the Docker command behind the scenes. Run this command in your PowerShell terminal:

```
Set-Alias -Name redis-cli -Value "docker exec -it redis-cache redis-cli"
```

(Note: This shortcut only lasts for your current PowerShell session. If you close the window, you will have to type it again).


### Option 2: Install Native Windows Tools (Permanent)
If you want the real tool installed directly onto Windows so you can talk to any Redis server, you can install the Node.js version of the CLI using npm

```
npm install -g redis-cli
```

Once installed, you can use the command rdcli to connect directly from Windows

```
rdcli -p 6379 ping
```

## How to See Your Running Redis Process

### Option 1: Use docker top 

This command acts like a mini-task manager specifically for a single container. Run this in PowerShell

```
docker top redis-cache
```

You will immediately see redis-server listed in the output along with its internal Process ID (PID).


### Option 2: Look inside the container with ps

You can tell Docker to run the Linux process list command (ps) inside your Redis container:

```
docker exec -it redis-cache ps aux | grep redis
```

### Option 3: List all running containers
If you just want to verify that the container itself is up and healthy, use

```
docker ps
```


Lifecycle:

Start:
```
redis-server
```

Accept connections.

Store data.

Serve requests.

Shutdown:
```
SHUTDOWN
```
or close server.


## Persistence Basics

If Redis stores in RAM…

then:

  What happens after restart?

RAM disappears.

Without persistence:

```
Redis restart
=
data gone
```

Redis can optionally save to disk.

Two major ways:

### 1 AOF
Append Only File.

Redis logs writes.

Example:

You do:
```
SET name Vikrant
SET age 22
```

Redis writes:
```
SET name Vikrant
SET age 22
```

to file.

Restart:

Redis replays commands.

Rebuilds memory.


### 2 RDB Snapshot

Periodic memory snapshot.

Like save game.

Example:

Every few minutes:
```
Memory → dump.rdb
```
Restart:

Load snapshot.

---

```
| Method | Idea                 |
| ------ | -------------------- |
| RDB    | save memory snapshot |
| AOF    | save command history |
```

Many production systems use both.

But remember:

Redis is RAM first.

Persistence is extra.

## Part 5 — TCP Connection to Redis

This is where networking connects with Redis.

Redis also uses: TCP

Same transport family

Default: 
```
localhost:6379
```

Meaning:
```
IP + port
```

Node connects:

```
await redis.connect()
```

Step 1
Node creates socket.

Like:
```
"Hey OS, I want network connection"
```

Step 2
TCP handshake.

You remember:
```
SYN
SYN-ACK
ACK
```

Now:

Connection established.


Step 3
Node and Redis have:
persistent TCP connection

This matters.

Unlike HTTP request-response repeatedly creating connections.

Redis client usually:

connect once
reuse connection

Fast.

```
Node
  |
  | TCP socket
  |
Redis:6379
```

### Behind the Scenes

Now your key question.

What happens during:
```
redis.get("user:1")
```


Suppose:
```
await redis.get("user:1");
```

Step 1

Node Redis client converts command into Redis protocol.

Called:
```
RESP
```
Redis Serialization Protocol.

You write:
```
get("user:1")
```

Actual wire message:
```
*2
$3
GET
$6
user:1
```

You don't see this.

Client creates it.


Step 2

Send through TCP socket.

Like:
```
Node → bytes → Redis
```

Step 3

Redis server receives.

Parses RESP.

Understands:
```
GET user:1
```

Step 4

Redis checks memory.

Internal lookup.

Simplified:

hash table lookup

Very fast.

Think:
```
obj[key]
```

almost.

Suppose:
```
user:1 → JSON
```

exists.


Step 5

Redis sends response via TCP.

RESP:
```
$15
{"name":"sam"}
```

Step 6

Node client parses.

You receive:
```
'{"name":"sam"}'
```

Whole flow:

```
redis.get()

↓

RESP encode

↓

TCP send

↓

Redis parse

↓

Memory lookup

↓

TCP response

↓

Client decode
```

Redis is essentially:

Networked RAM

This sentence captures its essence.