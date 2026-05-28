const express = require('express');
const {getUserById, fakeDB} = require('./mockDB.js');
const {connectRedis, client} = require('./redisClient.js');

const app = express();

connectRedis();

app.get("/users/:id", async(req,res) => {
    const id = req.params.id;

    // check redis first
    const cachedUser = await client.get(`user:${id}`);

    if(cachedUser){
        console.log("CACHE HIT");

        return res.json({
            source: "redis",
            data: JSON.parse(cachedUser)
        });
    }

    // fallback to DB
    console.log('CACHE MISS');

    // const user = await getUserById(id);
    const user = await fakeDB(id);

    if(!user){
        return res.status(404).json({
            message: "user not found"
        });
    }

    // save to redis
    await client.set(
        `user:${id}`, 
        JSON.stringify(user),
    {
        EX: 10
    });

    res.json({
        source: 'db',
        data: user
    });
});

app.listen(3000, () => {
    console.log("server running on port 3000");
})