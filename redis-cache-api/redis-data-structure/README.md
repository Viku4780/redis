Redis is not "one database."

Think of Redis as:

multiple specialized data structures living inside RAM.


### Like this

```
| Problem             | Best Redis Structure |
| ------------------- | -------------------- |
| Store one value     | String               |
| Store object fields | Hash                 |
| Maintain order      | List                 |
| Need uniqueness     | Set                  |
| Need ranking/score  | Sorted Set           |
```


## Redis Key Space Mental Model
Everything starts with:

```
key -> data structure
```

Example:
```
user:1 -> Hash
page:home -> String
leaderboard -> Sorted Set
queue:emails -> List
post:10:likes -> Set
```

The key decides:

- namespace
- ownership
- meaning

Senior engineers design keys carefully.

Common naming:

```
user:123
session:abc
cart:45
post:20:likes
```

## PART 1 — STRINGS

Most used Redis structure.

People think string means:

  only text

Wrong.

Redis String means:

  one value stored at one key

Can be:

- text
- JSON
- number
- boolean
- serialized data
- binary

## Why Strings Exist

Fastest and simplest structure.

Used when:

  I just need one value.


### Operations
core:

```
SET
GET
DEL
EXPIRE
INCR
DECR
```

### Use Case 1 — Cache

Classic.

Without cache:
```
Client

↓

Express

↓

Mongo

↓

Response
``` 

Every request hits DB.

Slow.

With Redis:
```
Client

↓

Express

↓

Redis

↓

Mongo only if miss
```

example: Mongo

```
{
  id:1,
  name:"Vikrant"
}
```

cache:  user:1

value:
```
{"id":1,"name":"Vikrant"}
```

express:

```
app.get("/users/:id", async (req,res)=>{

 const id=req.params.id

 const cached=await redis.get(`user:${id}`)

 if(cached){
   return res.json(JSON.parse(cached))
 }

 const user=await db.find(id)

 await redis.set(
   `user:${id}`,
   JSON.stringify(user),
   { EX:60 }
 )

 res.json(user)
})
```

### Use case 2 -- counters

strings support atomic increment
this is huge

command: INCR

example:

page views

without Redis: 
```
Read DB

↓

+1

↓

Write DB
```

Race conditions possible.

Redis:
```
INCR page:home:views
```

Atomic 
Safe

---

Meaning of atomic
No overlap
Even 1000 Requests
count stays correct

example: express

```
app.get("/visit", async(req,res)=>{

 const views=await redis.incr("views")

 res.json({views})
})
```

use cases:
- page views
- downloads
- API usage
- rate limiting
- analytics


### use case 3 - Sessions

old-school web sessions

Store: 
```
session:abc123
```

value:
```
{
 "userId":1
}
```

TTL:
```
30 min
```

Login:
```
await redis.set(
 "session:abc",
 JSON.stringify(user),
 {EX:1800}
)
```

Request:
```
const session=
await redis.get(sessionId)
```

### When not to use strings
bad for :
large changing objects

example:
```
{
 name:"A",
 age:20,
 city:"Delhi"
}
```

Updating:

city only?

Need:

```
read JSON

↓

modify

↓

rewrite whole thing
```

Inefficient.

Hash solves this


## HASHES
most important after strings

think of mini object inside redis

like js object:

```
{
 name:"Vikrant",
 age:22
}
```

Redis:

```
user:1
```


fields:

```
name -> Vikrant
age -> 22
```

Why Hash Exists

Problem:

Strings rewrite entire object.

Hash:

update only fields.

Efficient.

Commands:
```
HSET
HGET
HGETALL
HDEL
HEXISTS
```

Example

Store user:
```
HSET user:1
name Vikrant
age 22
city Patna
```

Get:
```
HGET user:1 name
```

Express:

```
await redis.hSet("user:1",{
 name:"Vikrant",
 age:22,
 city:"Patna"
})
```

Get:
```
const user=
await redis.hGetAll("user:1")
```

### Real Use Case — Profile Cache

Common.

User object:

Mongo:
```
{
 id:1,
 name:"Vikrant",
 city:"Patna",
 avatar:"..."
}
```

Redis Hash:
```
user:1
```

Update city:
```
HSET user:1 city Delhi
```

Only one field updated.

Huge efficiency.

Hash is:

Redis Object Store


When hashes shine:
user profiles
settings
metadata
partial updates


When NOT

Large nested JSON.

Redis hash:

not Mongo.

Complex nesting:

bad fit.


## Lists
Queue or ordered line

Like:

People waiting.
```
Front

↓

Middle

↓

Back
```
Redis preserves order.

---

Why Lists Exist

Many systems need:

ordered processing.

Example:

emails.

Need:

FIFO.


Commands

```
LPUSH
RPUSH
LPOP
RPOP
LRANGE
```


Mental Model

Left / Right.

Like train:

LEFT [A B C] RIGHT

Push:

left or right.

Pop:

left or right.

### Queue Example

Email queue.

New email:

RPUSH emailQueue

Worker:

LPOP emailQueue

FIFO.

---

Express:
Producer:

```
await redis.rPush(
 "emails",
 JSON.stringify(job)
)
```

Worker:
```
const job=
await redis.lPop("emails")
```

---

Architecture:
```
API

↓

Redis queue

↓

Background worker

↓

Send email
```

Real systems:

emails
notifications
jobs
image processing


## Sets
Think of Bag of unique items

Like JS:
```
Set()
```
No duplicates.

Order irrelevant.

---

Why Sets Exist

Problem:

Need uniqueness.

Example:

Likes.

User cannot like twice.

---

Commands
```
SADD
SMEMBERS
SREM
SISMEMBER
SCARD
```

Example

Likes:

post:1:likes

Add:

SADD post:1:likes user10

Duplicate:

ignored.

Check:

  SISMEMBER

Did user like?

---

Express:

Like:
```
await redis.sAdd(
 "post:1:likes",
 userId
)
```

Count:
```
await redis.sCard(
 "post:1:likes"
)
```

Set =
membership system


### Powerful Feature — Set Operations
Math operations.

Example:

Users liking:

Post1:

A B C

Post2:

B C D

Intersection:

SINTER

Result:

B C

Meaning:

liked both.

Recommendation systems.

Mutual interests.

Common friends.

Very powerful.


## Sorted Sets(ZSET)

Mental Model

Think:

Set + Score

Unique items

PLUS

ranking.


Why Exists

Need:

ordered by numeric score.

Example:
Leaderboard.

Normal Set:
no ranking.

List:
duplicates possible.

Need both:
uniqueness + score.

commands
```
ZADD
ZRANGE
ZREM
ZSCORE
ZINCRBY
```

Example:
Game leaderboard:
```
leaderboard
```

Add:
```
ZADD leaderboard
100 user1
250 user2
```

Meaning:
score
member.

Get top:
```
ZRANGE leaderboard -10 -1 REV
```

express:
score:
```
await redis.zAdd(
 "leaderboard",
 [{
   score:1200,
   value:userId
 }]
)
```

Top:
```
await redis.zRange(
 "leaderboard",
 0,
 9,
 {REV:true}
)
```

```
| Structure | Typical Speed |
| --------- | ------------: |
| String    |          O(1) |
| Hash      |          O(1) |
| List      |     O(1) ends |
| Set       |          O(1) |
| ZSet      |      O(log N) |
```

Why ZSet slower?

Maintains sorted order.

Tradeoff.

Still extremely fast.

```
| Feature    | Redis      |
| ---------- | ---------- |
| Session    | String     |
| User cache | Hash       |
| Feed queue | List       |
| Likes      | Set        |
| Trending   | Sorted Set |
```