const express = require("express");
const http = require("http")// node js built in http module. creates actual web server
const {Server} = require("socket.io")// import socket.io server class. it manages realtime connections, events etc.
const cors = require("cors");
const onlineUsers = {};// to keep track of online users. key is userId, value is socketId
const app = express();//express application instance

app.use(cors());
const server = http.createServer(app) //Socket.io needs the actual server. here we are creating actual server.

//Note -> Normally:
// app.listen(3000)
// works because Express internally creates an HTTP server for you.
// Internally Express does something similar to:
// const server = http.createServer(app);
// server.listen(3000);

// But with Socket.IO, we need direct access to that HTTP server.
// Because Socket.IO attaches itself to the actual server.

const io = new Server(server, {//attaches socket.io to http server
    cors:{
        origin:"*"
    }
})

io.on("connection", (socket)=>{
    console.log("User connected:", socket.id);

    socket.on("setUserOnline",({userId})=>{
        console.log("User is online:", userId);
        onlineUsers[userId] = socket.id;
        console.log("Current online users:", onlineUsers);
        io.emit("online_users", Object.keys(onlineUsers)); // Broadcast the updated list of online users to all clients
    })

    socket.on("send_message", (data)=>{
        const {to, from, message} = data;
        const targetUserSocketId = onlineUsers[to];
        if(targetUserSocketId){
            io.to(targetUserSocketId).emit("receive_message", { from, message });
            console.log("Message sent to user", to, "from", from);
        }

    })
    socket.on("disconnect", ()=>{
        console.log("User disconnected:", socket.id);
        // Remove the user from the online list
        for (const [id, socketId] of Object.entries(onlineUsers)) {
            if (socketId === socket.id) {
                delete onlineUsers[id];
                break;
            }
        }
        io.emit("online_users", Object.keys(onlineUsers)); // Broadcast the updated list of online users to all clients
    })

})

//Each connected user gets their own socket object. it represents one connected client.
const PORT = 3000;

server.listen(PORT,()=>{
    console.log(`Server running on port ${PORT}`)
})