const express = require('express');
const {getUserById} = require('./mockDB.js');
const {connectRedis} = require('./redisClient.js');

const app = express();

connectRedis();

app.get("/users/:id", async(req,res) => {
    const id = req.params.id;

    const user = await getUserById(id);

    if(!user){
        return res.status(404).json({
            message: "user not found"
        });
    }

    res.json(user);
});

app.listen(3000, () => {
    console.log("server running on port 3000");
})